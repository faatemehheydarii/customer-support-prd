import "server-only";
import { categoryLabel } from "@/server/shop/data";
import { faPrice } from "@/lib/format";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";
import { T } from "@/components/chat/texts";
import type { MockAdminConversationDetail, MockAdminQueueItem } from "@/mocks/admin";
import { productCardSchema } from "@/contracts/chat";
import { assistantEventLabel, conversationTopic, suggestedReferralAction } from "@/domain/admin/conversation-summary";
import type { Message, ReviewMark } from "@/generated/prisma/client";

// Real data for the admin panel (PRD-05b SCR-10, SCR-11). Same shapes as src/mocks/admin.ts so the
// Codex screens can swap the mock import for these functions. Callers must run requireAdmin() first.

const full = (u: { firstName: string | null; lastName: string | null; name: string } | null) =>
  u ? [u.firstName, u.lastName].filter(Boolean).join(" ") || u.name : "";

function historyMessage(message: Message & { reviewMarks: Pick<ReviewMark, "mark" | "correctAnswer">[] }) {
  const meta = message.sourceRefs as { refs?: { kind: string; version?: number }[]; afterCards?: unknown } | null;
  const ref = Array.isArray(meta?.refs) ? meta.refs[0] : undefined;
  const cards = Array.isArray(message.cards) ? message.cards.flatMap((entry) => {
    const parsed = productCardSchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  }) : [];
  return {
    id: message.id,
    sender: message.sender,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    source: ref ? { title: ref.kind, version: ref.version ?? 1, templated: message.checkResult === "template" } : undefined,
    cards,
    afterCards: typeof meta?.afterCards === "string" ? meta.afterCards : undefined,
    review: message.reviewMarks[0],
  };
}

async function assistantHistory(conversationId: string) {
  const events = await db.event.findMany({
    where: { conversationId, type: { in: ["EV-03", "EV-04", "EV-05", "EV-29", "EV-30", "EV-31", "EV-32"] } },
    orderBy: { occurredAt: "desc" },
    take: 30,
    select: { type: true, payload: true },
  });
  const actions = events.map(assistantEventLabel).filter((label): label is string => Boolean(label));
  return { actions: [...new Set(actions)].slice(0, 6).reverse(), hasAlternatives: events.some((event) => event.type === "EV-31") };
}

async function markConversationRead(conversationId: string, userId: string) {
  const lastReadAt = new Date();
  await db.messageRead.upsert({
    where: { conversationId_userId: { conversationId, userId } },
    create: { conversationId, userId, lastReadAt },
    update: { lastReadAt },
  });
  await logEvent("EV-13", { conversationId, actorType: "admin" });
}

/** SCR-10: every conversation that has a referral, newest activity first. */
export async function listQueue(currentUserId: string): Promise<MockAdminQueueItem[]> {
  const convs = await db.conversation.findMany({
    where: { referrals: { some: {} } },
    orderBy: { lastCustomerMessageAt: "desc" },
    take: 200,
    include: {
      owner: { select: { id: true, name: true, firstName: true, lastName: true } },
      referrals: { orderBy: { createdAt: "desc" }, take: 1 },
      messages: { orderBy: { createdAt: "asc" }, select: { sender: true, body: true, createdAt: true, sourceRefs: true } },
      reads: { where: { userId: currentUserId } },
    },
  });
  return convs.map((c) => {
    const r = c.referrals[0];
    const customer = c.messages.filter((m) => m.sender === "customer");
    const lastCustomer = customer.at(-1);
    const lastHuman = [...c.messages].reverse().find((m) => m.sender === "support");
    const unanswered = lastCustomer && (!lastHuman || lastHuman.createdAt < lastCustomer.createdAt) ? lastCustomer.createdAt.toISOString() : undefined;
    const read = c.reads[0]?.lastReadAt;
    return {
      routeKey: c.id,
      conversationId: c.id,
      referralId: r.id,
      state: c.state,
      referralReason: r.reason,
      referralOpenedAt: r.createdAt.toISOString(),
      lastUnansweredAt: c.state === "S3" || c.state === "S4" ? unanswered : undefined,
      closedAt: r.closedAt?.toISOString(),
      latestCustomerMessage: lastCustomer?.body ?? "",
      customerMessages: customer.map((m) => m.body),
      productNames: [],
      variantNames: [],
      sampleOrderIds: [],
      assignee: c.owner ? { id: c.owner.id, name: full(c.owner), isCurrentUser: c.owner.id === currentUserId } : undefined,
      unread: !!lastCustomer && (!read || read < lastCustomer.createdAt),
      hasHumanHistory: c.hasHumanHistory,
    } satisfies MockAdminQueueItem;
  });
}

/** SCR-11: handoff pack + full history. Opening marks it read for this admin only (DEC-101). */
export async function conversationDetail(conversationId: string, currentUserId: string): Promise<MockAdminConversationDetail | null> {
  const c = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      referrals: { orderBy: { createdAt: "desc" } },
      messages: { orderBy: { createdAt: "asc" }, include: {
        reviewMarks: { where: { userId: currentUserId }, orderBy: { createdAt: "desc" }, take: 1, select: { mark: true, correctAnswer: true } },
      } },
      store: { select: { name: true } },
      needs: true,
      recRounds: { orderBy: { createdAt: "desc" }, take: 3 },
      images: { where: { deletedAt: null, deleteAfter: { gt: new Date() } }, select: { id: true } },
    },
  });
  if (!c) return null;
  await markConversationRead(conversationId, currentUserId);
  const shownIds = [...new Set(c.recRounds.flatMap((r) => r.productIds))].slice(0, 6);
  const shown = shownIds.length ? await db.catalogProduct.findMany({ where: { id: { in: shownIds } }, select: { name: true } }) : [];
  const n = (c.needs?.criteria ?? {}) as { category?: string; budgetMax?: number; brandOut?: string[]; priority?: string };
  const context = [
    c.channel === "widget" ? `کانال: ویجت ${c.store?.name ?? ""}` : c.channel === "app" ? "کانال: وب‌اپ دستیار" : null,
    n.category ? `دنبال: ${categoryLabel(n.category)}${n.budgetMax ? ` تا ${faPrice(n.budgetMax)}` : ""}${n.brandOut?.length ? ` · به‌جز ${n.brandOut.join("، ")}` : ""}` : null,
    shown.length ? `محصولات پیشنهادشده: ${shown.map((p) => p.name).join("، ")}` : null,
    c.images.length ? "تصویر مشتری دارد (تا ۲۴ ساعت پس از ارسال)" : null,
  ].filter((x): x is string => !!x);
  const r = c.referrals[0];
  const topic = conversationTopic(c.lastTopic);
  const history = await assistantHistory(conversationId);
  return {
    routeKey: c.id,
    conversationId: c.id,
    topic,
    summary: r?.summaryStatus === "ready" ? r.summary : null,
    missingInfo: [],
    context,
    assistantActions: history.actions,
    suggestedAction: r ? suggestedReferralAction(topic, history.hasAlternatives) : undefined,
    messages: c.messages.map(historyMessage),
    closure: r?.closedAt ? { result: r.status, basis: r.outcomeBasis ?? "unconfirmed", reason: r.outcomeNote ?? r.closeReason ?? "", reopenLabel: r.reopenLabel ?? undefined, closedAt: r.closedAt.toISOString() } : undefined,
  };
}

/** TR-04 take from the queue; a second admin gets «taken» (EV-15). */
export async function takeOver(conversationId: string, userId: string) {
  const res = await db.conversation.updateMany({
    where: { id: conversationId, state: { in: ["S1", "S2", "S3"] }, OR: [{ ownerUserId: null }, { ownerUserId: userId }] },
    data: { state: "S4", waitType: null, ownerType: "admin", ownerUserId: userId, hasHumanHistory: true, lastStateChangeAt: new Date(), rowVersion: { increment: 1 } },
  });
  if (res.count === 0) {
    await logEvent("EV-15", { conversationId, actorType: "admin", payload: {} });
    return { ok: false as const, error: "این مکالمه را ادمین دیگری گرفت." };
  }
  await db.referral.updateMany({ where: { conversationId, status: "open" }, data: { ownerType: "admin", ownerUserId: userId } });
  const u = await db.user.findUnique({ where: { id: userId } });
  await db.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "system", body: T.supportJoined(full(u)) } });
  await logEvent("EV-14", { conversationId, actorType: "admin", payload: { origin: "queue" } });
  return { ok: true as const };
}

/** Reply: only the current owner (DEC-342). Max 2000 chars. */
export async function reply(conversationId: string, userId: string, body: string, askConfirm = false) {
  const text = body.trim();
  if (!text || text.length > 2000) return { ok: false as const, error: "متن پاسخ باید بین ۱ تا ۲۰۰۰ نویسه باشد." };
  const c = await db.conversation.findUnique({ where: { id: conversationId } });
  if (!c || c.state !== "S4" || c.ownerUserId !== userId) return { ok: false as const, error: "فقط مسئول همین مکالمه می‌تواند پاسخ بدهد." };
  await db.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "support", body: text, humanSenderId: userId, actions: askConfirm ? { kind: "confirm", selected: null } : undefined } });
  await logEvent("EV-17", { conversationId, actorType: "admin", payload: {} });
  return { ok: true as const };
}

/** TR-06 hand back to the assistant. */
export async function handBack(conversationId: string, userId: string) {
  const res = await db.conversation.updateMany({ where: { id: conversationId, state: "S4", ownerUserId: userId }, data: { state: "S1", ownerType: "system", ownerUserId: null, lastStateChangeAt: new Date() } });
  if (!res.count) return { ok: false as const, error: "فقط مسئول همین مکالمه می‌تواند آن را واگذار کند." };
  await db.referral.updateMany({ where: { conversationId, status: "open" }, data: { status: "handed_back", closedAt: new Date(), closedBy: userId } });
  await db.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "system", body: T.handedBack } });
  await logEvent("EV-18", { conversationId, actorType: "admin", payload: { to: "assistant" } });
  return { ok: true as const };
}

/** TR-07 / TR-08 close by the admin: resolved (recorded) or unconfirmed with a reason. */
export async function closeConversation(conversationId: string, userId: string, resolved: boolean, note: string) {
  const res = await db.conversation.updateMany({ where: { id: conversationId, state: "S4", ownerUserId: userId }, data: { state: resolved ? "S5" : "S6", waitType: null, lastStateChangeAt: new Date() } });
  if (!res.count) return { ok: false as const, error: "فقط مسئول همین مکالمه می‌تواند آن را ببندد." };
  await db.referral.updateMany({
    where: { conversationId, status: "open" },
    data: { status: resolved ? "closed_resolved" : "closed_unconfirmed", outcomeBasis: resolved ? "admin_recorded" : "unconfirmed", outcomeNote: note.slice(0, 500), closedBy: userId, closedAt: new Date() },
  });
  await db.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "system", body: T.closed } });
  await logEvent("EV-21", { conversationId, actorType: "admin", payload: { state: resolved ? "S5" : "S6", basis: resolved ? "admin_recorded" : "unconfirmed" } });
  return { ok: true as const };
}

/** US-07-05 pause / resume the assistant (W4). Logged with the admin for the panel banner. */
export async function setAssistantPaused(paused: boolean, userId: string) {
  const before = await assistantPaused();
  if (before === paused) return;
  await db.storeSettings.update({ where: { id: 1 }, data: { assistantPaused: paused } });
  await db.settingChange.create({ data: { settingKey: "assistantPaused", oldValue: String(before), newValue: String(paused), actorUserId: userId } });
  await logEvent("EV-19", { actorType: "admin", payload: { paused } });
}

/** Banner data: «پاسخ خودکار متوقف است — از [زمان] توسط [نام ادمین].» */
export async function pauseState() {
  const paused = await assistantPaused();
  if (!paused) return { paused, since: null, by: null };
  const c = await db.settingChange.findFirst({ where: { settingKey: "assistantPaused", newValue: "true" }, orderBy: { changedAt: "desc" } });
  const u = c?.actorUserId ? await db.user.findUnique({ where: { id: c.actorUserId } }) : null;
  return { paused, since: c?.changedAt.toISOString() ?? null, by: full(u) || null };
}

/**
 * SCR-12 «گفت‌وگوهای دستیار» (US-06-02): conversations the assistant handled without a human.
 * Returns queue-item and detail pairs in the mock shapes for buildBotReviewItems().
 */
export async function botConversations(currentUserId: string, conversationId?: string): Promise<{ queueItems: MockAdminQueueItem[]; details: MockAdminConversationDetail[] }> {
  const convs = await db.conversation.findMany({
    where: { id: conversationId, hasHumanHistory: false, messages: { some: { sender: "customer" } } },
    orderBy: { lastCustomerMessageAt: "desc" },
    take: 200,
    include: {
      messages: { orderBy: { createdAt: "asc" }, include: {
        reviewMarks: { where: { userId: currentUserId }, orderBy: { createdAt: "desc" }, take: 1, select: { mark: true, correctAnswer: true } },
        _count: { select: { reviewMarks: true } },
      } },
      reads: { where: { userId: currentUserId } },
    },
  });
  if (conversationId && convs.length) await markConversationRead(conversationId, currentUserId);
  const queueItems: MockAdminQueueItem[] = [];
  const details: MockAdminConversationDetail[] = [];
  for (const c of convs) {
    const customer = c.messages.filter((m) => m.sender === "customer");
    const assistant = c.messages.filter((m) => m.sender === "assistant");
    const last = customer.at(-1)!;
    const types = new Set<"no-answer" | "templated" | "unknown-stock" | "out-of-scope">();
    for (const m of assistant) {
      if (m.answerType === "no_answer") types.add("no-answer");
      if (m.checkResult === "template") types.add("templated");
      if (m.body.includes("اطلاعات موجودی آن به‌روز نیست")) types.add("unknown-stock");
    }
    queueItems.push({
      routeKey: c.id,
      conversationId: c.id,
      referralId: "",
      state: c.state,
      referralReason: "customer_request",
      referralOpenedAt: c.createdAt.toISOString(),
      latestCustomerMessage: last.body,
      customerMessages: customer.map((m) => m.body),
      productNames: c.topics,
      variantNames: [],
      sampleOrderIds: [],
      unread: !c.reads[0] || c.reads[0].lastReadAt < last.createdAt,
      hasHumanHistory: false,
    });
    details.push({
      routeKey: c.id,
      conversationId: c.id,
      summary: null,
      topic: conversationTopic(c.lastTopic),
      missingInfo: [],
      assistantActions: conversationId ? (await assistantHistory(c.id)).actions : [],
      messages: conversationId ? c.messages.map(historyMessage) : c.messages.map((m) => ({
        id: m.id, sender: m.sender, body: m.body, createdAt: m.createdAt.toISOString(),
      })),
      botResponseTypes: [...types],
      reviewedResponseCount: assistant.filter((m) => m._count.reviewMarks > 0).length,
    });
  }
  return { queueItems, details };
}

export async function assistantPaused() {
  return (await db.storeSettings.findUnique({ where: { id: 1 }, select: { assistantPaused: true } }))?.assistantPaused ?? false;
}
