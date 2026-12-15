import "server-only";
import { db } from "@/server/db/client";
import { getModel } from "@/server/model";
import { removeFromBundle, swapInBundle } from "@/domain/shop/bundle";
import { decideShop, compare, bundleReply, type ShopDecision, type ShopInput, type ShopReply } from "@/domain/shop/decide";
import { verifyComposed } from "@/domain/assistant/verify";
import type { Needs } from "@/domain/shop/types";
import type { ShopAction } from "@/contracts/chat";
import { faNumber, faPrice, normalizeFa } from "@/lib/format";
import { T } from "@/components/chat/texts";
import { loadShop, categoryLabel, type Channel } from "@/server/shop/data";
import { loadStore } from "./data";
import { createReferral } from "./handoff";
import { logEvent } from "./events";
import { agent as jooya, type Answer as JooyaAnswer } from "@/server/jooya/agent";
import { isSell } from "@/server/jooya/words";

const TIMEOUT_MS = 20_000; // whole answer (architecture §5.4)
const fmt = { price: faPrice, num: faNumber };

/** The customer's conversation for this channel (app, or one widget store). */
export async function conversationFor(browserTokenId: string, channel: Channel, create: boolean) {
  const storeId = channel.kind === "widget" ? channel.store.id : null;
  const found = await db.conversation.findFirst({ where: { browserTokenId, storeId, channel: channel.kind }, orderBy: { createdAt: "desc" } });
  if (found || !create) return found;
  return db.conversation.create({ data: { browserTokenId, storeId, channel: channel.kind } });
}

/** Customer message → stored → answer or referral (SQD-01). Same id twice = one message (CR-03). */
export async function receiveCustomerMessage(browserTokenId: string, id: string, body: string, channel: Channel) {
  const store = await loadStore();
  let conv = (await conversationFor(browserTokenId, channel, true))!;

  const dup = await db.message.findUnique({ where: { id } });
  if (dup) {
    await logEvent("EV-02", { conversationId: conv.id, payload: { messageId: id } });
    return conv.id;
  }
  await db.message.create({ data: { id, conversationId: conv.id, sender: "customer", body, bodyNormalized: normalizeFa(body) } });
  await db.conversation.update({ where: { id: conv.id }, data: { lastCustomerMessageAt: new Date() } });
  await logEvent("EV-01", { conversationId: conv.id, actorType: "customer", payload: { messageId: id, channel: channel.kind } });

  if (!(await botMayAnswer(conv.id))) return conv.id;
  conv = (await db.conversation.findUnique({ where: { id: conv.id } }))!;
  if (store.settings.paused) {
    await createReferral(conv.id, "assistant_paused", "system", store);
    return conv.id;
  }
  await answer(conv.id, body, channel);
  return conv.id;
}

/** Human path and reopen rules (TR-05, TR-09). Returns false when the bot must stay silent. */
async function botMayAnswer(conversationId: string) {
  const store = await loadStore();
  const conv = (await db.conversation.findUnique({ where: { id: conversationId } }))!;
  // A human owns the chat: the assistant publishes nothing (TR-05).
  if (conv.state === "S4") return false;
  // Waiting for support (S3): the request stays open and the assistant keeps helping (DEC-371); the notice is said once.
  if (conv.state === "S3") {
    await waitNoticeOnce(conversationId);
    return true;
  }
  if (conv.state === "S5" || conv.state === "S6") {
    await logEvent("EV-22", { conversationId, payload: { to: conv.hasHumanHistory ? "S3" : "S1" } });
    if (conv.hasHumanHistory) {
      await createReferral(conversationId, "reopened", "system", store);
      return false;
    }
    await db.conversation.update({ where: { id: conversationId }, data: { state: "S1", waitType: null, clarifyTurns: 0 } });
  }
  return true;
}

/** «درخواست شما ثبت شده…» once per open referral, not on every message (DEC-371). */
async function waitNoticeOnce(conversationId: string) {
  const ref = await db.referral.findFirst({ where: { conversationId, status: "open" }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  const said = await db.message.count({ where: { conversationId, sender: "assistant", body: T.alreadyRegistered, createdAt: { gte: ref?.createdAt ?? new Date(0) } } });
  if (!said) await say(conversationId, { body: T.alreadyRegistered, answerType: "partial" });
}

async function sessionInput(conversationId: string, channel: Channel, text: string) {
  const [shop, needsRow, rounds] = await Promise.all([
    loadShop(channel),
    db.conversationNeeds.findUnique({ where: { conversationId } }),
    db.recommendationRound.findMany({ where: { conversationId }, orderBy: { createdAt: "asc" } }),
  ]);
  const needs = (needsRow?.criteria ?? {}) as Needs;
  return {
    shop,
    base: {
      text, needs,
      products: shop.products, categories: shop.categories, stores: shop.stores, knowledge: shop.knowledge,
      lastRound: rounds.at(-1)?.productIds ?? [], shown: rounds.flatMap((r) => r.productIds),
      hostStore: channel.kind === "widget" ? channel.store : null, now: new Date(), fmt,
    } satisfies Omit<ShopInput, "u">,
  };
}

/** Selling one's own appliance (Ava, Dec 15): a real form, Divar's market price, then a ready ad — the same steps as Jooya. */
const SELL = /(بفروش|فروختن|آگهی|دیوار|دست ?دوم|کهنه شده|قدیمی شده)/;
async function sellTurn(conversationId: string, text: string): Promise<boolean> {
  const rows = await db.message.findMany({ where: { conversationId }, orderBy: { createdAt: "desc" }, take: 10, select: { sender: true, body: true, cards: true } });
  const prev = rows.find((r, i) => i > 0 && r.sender === "assistant");
  const prevJooya = (prev?.cards as { kind?: string; answer?: JooyaAnswer } | null)?.kind === "jooya" ? (prev!.cards as { answer: JooyaAnswer }).answer : null;
  const inSell = !!prevJooya && (prevJooya.kind === "form" || prevJooya.kind === "listing" || (prevJooya.kind === "results" && prevJooya.chips.includes("دیوار")));
  const wantsAd = /متن آگهی|آگهی(ش)? ?(رو|را)? ?(بنویس|بذار|بزار|ثبت|کن)|ثبت (در|تو) دیوار/.test(text);
  if (!(isSell(text) || (SELL.test(text) && /یخچال|لباسشویی|ظرفشویی|اجاق|تلویزیون|فریزر|کولر|ماکروویو|مایکروویو/.test(text)) || (inSell && (prevJooya!.kind === "form" || wantsAd || isSell(text))))) return false;
  const label = (c: unknown) => {
    const a = (c as { kind?: string; answer?: JooyaAnswer } | null)?.kind === "jooya" ? (c as { answer: JooyaAnswer }).answer : null;
    if (!a) return null;
    if (a.kind === "form") return `[form:${a.topic}] ${a.title}`;
    if (a.kind === "listing") return `[listing] ${a.adTitle}`;
    if (a.kind === "results") return `${a.chips.includes("دیوار") ? "[sell]" : "[results]"} ${a.title}`;
    return a.kind === "message" ? a.text : a.title;
  };
  const msgs = rows.slice().reverse().map((r) => ({ role: r.sender === "customer" ? ("user" as const) : ("assistant" as const), text: r.sender === "customer" ? r.body : label(r.cards) ?? r.body })).filter((m) => m.text);
  const a = await jooya(msgs, { name: "تهران", lat: 35.7219, lng: 51.3347 });
  const body = a.kind === "form" ? "برای اینکه قیمت درستی بگویم، این‌ها را مشخص کنید:" : a.kind === "results" ? (a.items.length ? "قیمت بازار را از آگهی‌های مشابه در دیوار درآوردم:" : "الان آگهی مشابهی پیدا نکردم.") : a.kind === "listing" ? "متن آگهی‌تان آماده است:" : a.kind === "message" ? a.text : "بفرمایید:";
  await say(conversationId, { body, answerType: "partial", shop: { kind: "jooya", answer: a } as unknown as ShopReply["shop"] });
  await logEvent("EV-28", { conversationId, payload: { intent: "sell", category: null } });
  return true;
}

async function answer(conversationId: string, text: string, channel: Channel) {
  if (await sellTurn(conversationId, text).catch((e) => { console.error("[sell]", (e as Error).message); return false; })) return;
  const model = getModel();
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const started = Date.now();
  const waiting = (await db.conversation.findUnique({ where: { id: conversationId }, select: { state: true } }))?.state === "S3";
  try {
    const { shop, base } = await sessionInput(conversationId, channel, text);
    const context = base.needs.category ? `the customer is looking for ${base.needs.category}` : undefined;
    const u = await model.understandShop({ text, vocabulary: shop.vocabulary, context }, signal);
    await logEvent("EV-28", { conversationId, payload: { intent: u.value.intent, category: u.value.needs.category ?? null }, usage: u.usage, cost: u.cost, durationMs: u.durationMs });
    const d = decideShop({ ...base, u: u.value });
    await compose(d.replies, text, conversationId, signal);
    // Publish only if nothing changed meanwhile: still bot-owned and no newer customer message (DEC-51, DEC-71).
    const fresh = await db.conversation.findUnique({ where: { id: conversationId } });
    const newer = await db.message.count({ where: { conversationId, sender: "customer", createdAt: { gt: new Date(started) } } });
    if (!fresh || fresh.state === "S4" || (fresh.state === "S3" && !waiting) || newer > 0 || signal.aborted) {
      await logEvent("EV-16", { conversationId, payload: { reason: newer > 0 ? "newer_message" : "taken_over" } });
      return;
    }
    await publish(conversationId, d);
  } catch (e) {
    await logEvent("EV-11", { conversationId, payload: { kind: signal.aborted ? "timeout" : "error", task: "understand" } });
    console.error("[assistant]", (e as Error).message);
    await say(conversationId, { body: T.serviceError, answerType: "no_answer", action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } });
  }
}

/** The model may reword knowledge answers; a failed check keeps the template (DEC-52). */
async function compose(replies: ShopReply[], question: string, conversationId: string, signal: AbortSignal) {
  const model = getModel();
  if (model.name === "fake") return;
  const store = await loadStore();
  for (const r of replies) {
    if (!r.composeFrom) continue;
    try {
      const c = await model.compose({ facts: r.composeFrom, question, tone: store.settings.tone, toneNote: store.settings.toneNote }, signal);
      await logEvent("EV-12", { conversationId, payload: { task: "compose" }, usage: c.usage, cost: c.cost, durationMs: c.durationMs });
      (r as ShopReply & { checked?: string }).checked = verifyComposed(c.value, r.composeFrom) ? "accepted" : "template";
      if ((r as ShopReply & { checked?: string }).checked === "accepted") r.body = c.value;
    } catch {
      (r as ShopReply & { checked?: string }).checked = "template";
    }
  }
}

async function publish(conversationId: string, d: ShopDecision) {
  const store = await loadStore();
  const waiting = (await db.conversation.findUnique({ where: { id: conversationId }, select: { state: true } }))?.state === "S3";
  if (waiting && d.handoff && !d.replies.length) d.replies.push({ body: T.alreadyRegistered, answerType: "partial" } as ShopReply);
  const last = d.replies.at(-1);
  if (last && d.confirm && !last.action) last.action = { kind: "confirm", selected: null };
  for (const r of d.replies) await say(conversationId, r);
  for (const e of d.events) await logEvent(e.type, { conversationId, payload: e.payload });
  await db.conversationNeeds.upsert({
    where: { conversationId },
    create: { conversationId, category: d.needs.category ?? null, criteria: d.needs },
    update: { category: d.needs.category ?? null, criteria: d.needs, updatedAt: new Date() },
  });
  if (d.round?.length) await db.recommendationRound.create({ data: { conversationId, productIds: d.round, criteria: d.needs } });
  // While waiting for support the conversation stays in S3 so the referral keeps its place in the queue.
  await db.conversation.update({
    where: { id: conversationId },
    data: waiting
      ? { lastTopic: d.needs.category ?? null }
      : { state: d.confirm ? "S2" : "S1", waitType: d.confirm ? "confirm" : null, lastTopic: d.needs.category ?? null, lastStateChangeAt: new Date() },
  });
  if (d.handoff && !waiting) await createReferral(conversationId, d.handoff, d.handoff === "customer_request" ? "customer" : "system", store);
}

async function say(conversationId: string, r: Partial<ShopReply> & { body: string; answerType?: ShopReply["answerType"]; checked?: string; meta?: Record<string, unknown> }) {
  await db.message.create({
    data: {
      id: crypto.randomUUID(),
      conversationId,
      sender: "assistant",
      body: r.body,
      answerType: r.answerType,
      checkResult: r.checked === "accepted" ? "accepted" : r.checked === "template" ? "template" : null,
      cards: r.shop ?? undefined,
      actions: r.action ?? undefined,
      sourceRefs: { afterCards: r.afterCards, ...(r.meta ?? {}) },
    },
  });
}

/** Card buttons and needs edits (US-08-01, 03, 04, 05). No model call. */
export async function runShopAction(browserTokenId: string, a: ShopAction, channel: Channel) {
  const conv = await conversationFor(browserTokenId, channel, a.kind !== "click");
  if (!conv) return null;
  if (a.kind === "click") {
    await logEvent("EV-34", { conversationId: conv.id, payload: { productId: a.productId, store: a.store, channel: channel.kind } });
    return conv.id;
  }
  if (!(await botMayAnswer(conv.id))) return conv.id;
  const { base } = await sessionInput(conv.id, channel, "");
  const events: ShopDecision["events"] = [];
  let d: ShopDecision;
  switch (a.kind) {
    case "more":
      d = decideShop({ ...base, u: { intent: "more", needs: {} } });
      break;
    case "feedback":
      d = decideShop({ ...base, u: { intent: "feedback", needs: {}, feedback: a.value } });
      break;
    case "compare": {
      const picked = a.productIds.map((id) => base.products.find((p) => p.id === id)).filter((p) => !!p);
      if (picked.length < 2) return conv.id;
      d = compare({ ...base, u: { intent: "compare", needs: {} } }, picked, events);
      break;
    }
    case "bundle": {
      const b = base.needs.bundle;
      if (!b) return conv.id;
      const next = a.op === "remove" ? removeFromBundle(b, a.category) : swapInBundle(base.products, b, a.category, a.op, base.now);
      d = bundleReply({ ...base, u: { intent: "bundle", needs: {} } }, next, events);
      break;
    }
    case "needs": {
      let needs: Needs = a.reset ? {} : { ...base.needs };
      if (a.remove) delete (needs as Record<string, unknown>)[a.remove];
      if (a.budgetMax) needs = { ...needs, budgetMax: a.budgetMax, budgetSkipped: undefined };
      const note = a.reset ? "نیازها پاک شد. از اول بگویید دنبال چه هستید." : `نیازها به‌روز شد${needs.category ? ` (${categoryLabel(needs.category)})` : ""}.`;
      d = needs.category && !a.reset
        ? decideShop({ ...base, needs: {}, u: { intent: "shop", needs } })
        : { replies: [{ body: note, answerType: "partial" }], needs, confirm: false, events };
      if (needs.category && !a.reset) d.replies.unshift({ body: note, answerType: "partial" });
      break;
    }
    case "image_confirm": {
      const img = await db.userImage.findFirst({ where: { id: a.imageId, conversationId: conv.id } });
      const reading = (img?.analysis ?? {}) as { category?: string; style?: string; colors?: string[] };
      if (!img) return conv.id;
      await db.userImage.update({ where: { id: img.id }, data: { confirmed: true } });
      await markImageCard(conv.id, img.id);
      const add: Needs = {};
      if (a.keep.includes("category") && reading.category) add.category = reading.category;
      if (a.keep.includes("style") && reading.style) add.style = reading.style;
      const colors = (reading.colors ?? []).filter((c) => a.keep.includes(`color:${c}`));
      if (colors.length) add.colors = colors;
      const needs: Needs = { ...base.needs, ...add };
      d = decideShop({ ...base, needs, u: { intent: "shop", needs: {} } });
      break;
    }
  }
  await publish(conv.id, d);
  return conv.id;
}

async function markImageCard(conversationId: string, imageId: string) {
  const msgs = await db.message.findMany({ where: { conversationId, sender: "assistant" }, orderBy: { createdAt: "desc" }, take: 10 });
  const m = msgs.find((x) => (x.cards as { kind?: string; imageId?: string } | null)?.imageId === imageId);
  if (m) await db.message.update({ where: { id: m.id }, data: { cards: { ...(m.cards as object), status: "confirmed" } } });
}

/** EP-10: a customer image → stored privately (24 h) → reading shown for confirmation. */
export async function receiveImage(browserTokenId: string, channel: Channel, file: { body: Buffer; mime: string }, put: (key: string, body: Buffer, type: string) => Promise<void>) {
  const conv = (await conversationFor(browserTokenId, channel, true))!;
  const ext = file.mime === "image/png" ? "png" : file.mime === "image/webp" ? "webp" : "jpg";
  const id = crypto.randomUUID();
  const key = `user-images/${conv.id}/${id}.${ext}`;
  await put(key, file.body, file.mime);
  await db.userImage.create({ data: { id, conversationId: conv.id, storageKey: key, mime: file.mime, size: file.body.length, deleteAfter: new Date(Date.now() + 24 * 3600_000) } });
  await db.message.create({ data: { id: crypto.randomUUID(), conversationId: conv.id, sender: "customer", body: "تصویر", sourceRefs: { imageId: id } } });
  await db.conversation.update({ where: { id: conv.id }, data: { lastCustomerMessageAt: new Date() } });
  await logEvent("EV-35", { conversationId: conv.id, payload: { size: file.body.length, mime: file.mime } });
  if (!(await botMayAnswer(conv.id))) return conv.id;

  try {
    const shop = await loadShop(channel);
    const r = await getModel().readImage({ image: file.body, mime: file.mime, vocabulary: shop.vocabulary }, AbortSignal.timeout(TIMEOUT_MS));
    await db.userImage.update({ where: { id }, data: { analysis: r.value } });
    const labels = [
      ...(r.value.category ? [{ key: "category", label: "نوع وسیله", value: categoryLabel(r.value.category) }] : []),
      ...(r.value.style ? [{ key: "style", label: "سبک", value: r.value.style }] : []),
      ...r.value.colors.map((c) => ({ key: `color:${c}`, label: "رنگ", value: c })),
      ...(r.value.material ? [{ key: "material", label: "جنس", value: r.value.material }] : []),
      ...(r.value.form ? [{ key: "form", label: "فرم", value: r.value.form }] : []),
    ];
    if (!labels.length) {
      await say(conv.id, { body: "از این تصویر برداشت روشنی ندارم. با چند کلمه بگویید دنبال چه هستید.", answerType: "partial" });
    } else {
      await say(conv.id, { body: "برداشت من از تصویر شما این است. هرکدام درست نیست، تیکش را بردارید:", answerType: "partial", shop: { kind: "image", imageId: id, labels, status: "pending" } });
    }
  } catch (e) {
    console.error("[image]", (e as Error).message);
    await say(conv.id, { body: "تصویر بررسی نشد. می‌توانید بدون تصویر ادامه دهید و بنویسید دنبال چه هستید.", answerType: "partial" });
  }
  return conv.id;
}

/** «گفت‌وگو با پشتیبان» button and «تلاش دوباره» (US-04-01). No model call. */
export async function requestHuman(browserTokenId: string, channel: Channel) {
  const store = await loadStore();
  const conv = (await conversationFor(browserTokenId, channel, true))!;
  await logEvent("EV-08", { conversationId: conv.id, payload: { via: "button" } });
  if (conv.state !== "S3" && conv.state !== "S4") await createReferral(conv.id, "customer_request", "customer", store);
  return conv.id;
}

/** «جواب سؤالتان را گرفتید؟» (TR-07 / back to S1). */
export async function confirmResolved(browserTokenId: string, yes: boolean, channel: Channel) {
  const conv = await conversationFor(browserTokenId, channel, false);
  if (!conv) return null;
  const last = await db.message.findFirst({ where: { conversationId: conv.id, sender: { in: ["assistant", "support"] } }, orderBy: { createdAt: "desc" } });
  const action = last?.actions as { kind?: string; selected?: string | null } | null;
  if (!last || action?.kind !== "confirm" || action.selected) return conv.id;
  await db.message.update({ where: { id: last.id }, data: { actions: { kind: "confirm", selected: yes ? "yes" : "no" } } });
  if (yes) {
    await say(conv.id, { body: T.afterYes, answerType: "partial" });
    await db.conversation.update({ where: { id: conv.id }, data: { state: "S5", waitType: null, lastStateChangeAt: new Date() } });
    await db.referral.updateMany({ where: { conversationId: conv.id, status: "open" }, data: { status: "closed_resolved", outcomeBasis: "customer_confirmed", closedAt: new Date() } });
    await logEvent("EV-21", { conversationId: conv.id, payload: { state: "S5", basis: "customer_confirmed" } });
  } else {
    await say(conv.id, { body: T.afterNo, answerType: "partial", action: { kind: "handoff", label: "ثبت برای پشتیبانی" } });
    if (conv.state === "S2") await db.conversation.update({ where: { id: conv.id }, data: { state: "S1", waitType: null } });
  }
  return conv.id;
}

