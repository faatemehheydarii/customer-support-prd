import "server-only";
import { db } from "@/server/db/client";
import { getModel } from "@/server/model";
import { decide, type Reply } from "@/domain/assistant/decide";
import { verifyComposed } from "@/domain/assistant/verify";
import { faDate, faNumber, faPrice, faTime, normalizeFa } from "@/lib/format";
import { T } from "@/components/chat/texts";
import { loadStore, type StoreData } from "./data";
import { createReferral } from "./handoff";
import { logEvent } from "./events";

const TIMEOUT_MS = 20_000; // whole answer (architecture §5.4)

/** Customer message → stored → answer or referral (SQD-01). Same id twice = one message (CR-03). */
export async function receiveCustomerMessage(browserTokenId: string, id: string, body: string) {
  const store = await loadStore();
  let conv = await db.conversation.findFirst({ where: { browserTokenId }, orderBy: { createdAt: "desc" } });
  if (!conv) conv = await db.conversation.create({ data: { browserTokenId } });

  const dup = await db.message.findUnique({ where: { id } });
  if (dup) {
    await logEvent("EV-02", { conversationId: conv.id, payload: { messageId: id } });
    return { conversationId: conv.id, store };
  }
  await db.message.create({ data: { id, conversationId: conv.id, sender: "customer", body, bodyNormalized: normalizeFa(body) } });
  await db.conversation.update({ where: { id: conv.id }, data: { lastCustomerMessageAt: new Date() } });
  await logEvent("EV-01", { conversationId: conv.id, actorType: "customer", payload: { messageId: id } });

  // Human path: message joins the open request (TR-05).
  if (conv.state === "S3" || conv.state === "S4") {
    if (conv.state === "S3") await say(conv.id, { body: T.alreadyRegistered, answerType: "partial" });
    return { conversationId: conv.id, store };
  }
  // Reopen (TR-09): with human history → queue; bot only → answer again.
  if (conv.state === "S5" || conv.state === "S6") {
    await logEvent("EV-22", { conversationId: conv.id, payload: { to: conv.hasHumanHistory ? "S3" : "S1" } });
    if (conv.hasHumanHistory) {
      await createReferral(conv.id, "reopened", "system", store);
      return { conversationId: conv.id, store };
    }
    conv = await db.conversation.update({ where: { id: conv.id }, data: { state: "S1", waitType: null, clarifyTurns: 0 } });
  }
  // Assistant paused (TR-10).
  if (store.settings.paused) {
    await createReferral(conv.id, "assistant_paused", "system", store);
    return { conversationId: conv.id, store };
  }

  await answer(conv.id, body, store, conv.waitType === "clarify" ? conv.clarifyProductRef : null, conv.clarifyTurns, conv.topics.at(-1) ?? null);
  return { conversationId: conv.id, store };
}

async function answer(conversationId: string, text: string, store: StoreData, clarifyProduct: string | null, clarifyTurns: number, lastProduct: string | null) {
  const model = getModel();
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const started = Date.now();
  const history = (await db.message.findMany({ where: { conversationId, sender: "customer" }, orderBy: { createdAt: "desc" }, take: 5 })).map((m) => m.body).reverse().slice(0, -1);
  try {
    const u = await model.understand({ text, history, vocabulary: store.vocabulary, clarifyProduct }, signal);
    await logEvent("EV-28", { conversationId, payload: { intent: u.value.intent, product: u.value.product, topic: u.value.topic }, usage: u.usage, cost: u.cost, durationMs: u.durationMs });
    if (model.name !== "fake") await logEvent("EV-12", { conversationId, payload: { task: "understand" }, usage: u.usage, cost: u.cost, durationMs: u.durationMs });

    const d = decide({
      u: u.value,
      text,
      catalog: store.catalog,
      knowledge: store.knowledge,
      orders: store.orders,
      thresholdMinutes: store.settings.thresholdMinutes,
      clarifyTurns: clarifyProduct ? clarifyTurns : 0,
      now: new Date(),
      capabilities: store.settings.capabilities,
      lastProduct,
      fmt: { time: (x) => faTime(x, store.settings.timezone), date: (x) => faDate(x, store.settings.timezone), price: faPrice, num: faNumber },
    });

    // Reword knowledge answers with the model; keep the template if the text check fails (DEC-52).
    for (const r of d.replies) {
      if (!r.composeFrom || model.name === "fake") continue;
      try {
        const c = await model.compose({ facts: r.composeFrom, question: text, tone: store.settings.tone, toneNote: store.settings.toneNote }, signal);
        await logEvent("EV-12", { conversationId, payload: { task: "compose" }, usage: c.usage, cost: c.cost, durationMs: c.durationMs });
        if (verifyComposed(c.value, r.composeFrom)) { r.body = c.value; (r as Reply & { checked?: string }).checked = "accepted"; }
        else (r as Reply & { checked?: string }).checked = "template";
      } catch {
        (r as Reply & { checked?: string }).checked = "template";
      }
    }

    // Publish only if nothing changed meanwhile: still bot-owned and no newer customer message (DEC-51, DEC-71).
    const fresh = await db.conversation.findUnique({ where: { id: conversationId } });
    const newer = await db.message.count({ where: { conversationId, sender: "customer", createdAt: { gt: new Date(started) } } });
    if (!fresh || fresh.state === "S3" || fresh.state === "S4" || newer > 0 || signal.aborted) {
      await logEvent("EV-16", { conversationId, payload: { reason: newer > 0 ? "newer_message" : "taken_over" } });
      return;
    }

    for (const r of d.replies) await say(conversationId, r);
    for (const e of d.events) await logEvent(e.type, { conversationId, payload: e.payload });
    for (const x of d.discrepancies ?? []) await upsertDiscrepancy(x.variantId, x.type, conversationId);
    await db.conversation.update({
      where: { id: conversationId },
      data: {
        state: d.next.state,
        waitType: d.next.waitType ?? null,
        clarifyProductRef: d.next.clarifyProduct ?? null,
        clarifyTurns: d.next.waitType === "clarify" ? { increment: 1 } : 0,
        lastTopic: u.value.topic ?? u.value.intent,
        ...(u.value.product ? { topics: { push: u.value.product } } : {}),
        lastStateChangeAt: new Date(),
      },
    });
    if (d.handoff) await createReferral(conversationId, d.handoff, d.handoff === "customer_request" ? "customer" : "system", store);
  } catch (e) {
    const timeout = signal.aborted;
    await logEvent("EV-11", { conversationId, payload: { kind: timeout ? "timeout" : "error", task: "understand" } });
    console.error("[assistant]", (e as Error).message);
    await say(conversationId, { body: T.serviceError, answerType: "no_answer", action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } });
  }
}

async function say(conversationId: string, r: Reply & { checked?: string }) {
  await db.message.create({
    data: {
      id: crypto.randomUUID(),
      conversationId,
      sender: "assistant",
      body: r.body,
      answerType: r.answerType,
      checkResult: r.checked === "accepted" ? "accepted" : r.checked === "template" ? "template" : null,
      cards: r.cards ?? undefined,
      actions: r.action ?? undefined,
      sourceRefs: { refs: r.sourceRefs ?? [], demo: r.demo ?? false, afterCards: r.afterCards },
    },
  });
}

/** One open case per variant and type (partial unique index); repeat = occurrence +1 (EP-02). */
async function upsertDiscrepancy(variantId: string, type: "threshold_unset" | "no_source" | "invalid_verified_at" | "stale", conversationId: string) {
  const open = await db.discrepancy.findFirst({ where: { variantId, type, status: "open" } });
  if (open) {
    await db.discrepancy.update({ where: { id: open.id }, data: { occurrenceCount: { increment: 1 }, customersAsked: { increment: open.originConversationId === conversationId ? 0 : 1 }, lastOccurredAt: new Date() } });
  } else {
    const c = await db.discrepancy.create({ data: { variantId, type, originConversationId: conversationId } }).catch(() => null);
    if (c) await logEvent("EV-07", { conversationId, payload: { discrepancyId: c.id, variantId, type } });
  }
}

/** «گفت‌وگو با پشتیبان» button and «تلاش دوباره» (US-04-01). No model call. */
export async function requestHuman(browserTokenId: string) {
  const store = await loadStore();
  let conv = await db.conversation.findFirst({ where: { browserTokenId }, orderBy: { createdAt: "desc" } });
  if (!conv) conv = await db.conversation.create({ data: { browserTokenId } });
  await logEvent("EV-08", { conversationId: conv.id, payload: { via: "button" } });
  if (conv.state !== "S3" && conv.state !== "S4") await createReferral(conv.id, "customer_request", "customer", store);
  return { conversationId: conv.id, store };
}

/** «جواب سؤالتان را گرفتید؟» (TR-07 / back to S1). */
export async function confirmResolved(browserTokenId: string, yes: boolean) {
  const store = await loadStore();
  const conv = await db.conversation.findFirst({ where: { browserTokenId }, orderBy: { createdAt: "desc" } });
  if (!conv) return { conversationId: null, store };
  const last = await db.message.findFirst({ where: { conversationId: conv.id, sender: { in: ["assistant", "support"] } }, orderBy: { createdAt: "desc" } });
  const action = last?.actions as { kind?: string; selected?: string | null } | null;
  if (!last || action?.kind !== "confirm" || action.selected) return { conversationId: conv.id, store };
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
  return { conversationId: conv.id, store };
}
