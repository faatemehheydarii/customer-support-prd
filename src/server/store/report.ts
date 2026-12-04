import "server-only";
import { db } from "@/server/db/client";
import { stockOutcome } from "@/domain/rules/stock";

// SCR-26 measurement report (US-06-03, DEC-319, DEC-336). Manager only: requireStoreManager().
// Numbers come from stored rows and events; never message text in the CSV (NFR-06).

export async function report(from: Date, to: Date) {
  const range = { gte: from, lt: to };
  const [convs, messages, referrals, events, failures, settings, variants] = await Promise.all([
    db.conversation.findMany({ where: { createdAt: range }, select: { id: true, state: true, lastTopic: true } }),
    db.message.findMany({ where: { createdAt: range }, select: { conversationId: true, sender: true, createdAt: true, answerType: true, checkResult: true } }),
    db.referral.findMany({ where: { createdAt: range }, select: { reason: true, status: true, outcomeBasis: true, createdAt: true, ownerUserId: true, conversationId: true, reopenLabel: true, previousReferralId: true } }),
    db.event.findMany({ where: { occurredAt: range }, select: { type: true, payload: true, cost: true, durationMs: true } }),
    db.eventWriteFailure.count({ where: { occurredAt: range } }),
    db.storeSettings.findUnique({ where: { id: 1 } }),
    db.variant.findMany({ include: { inventory: { where: { approvalStatus: "approved", activeInCheck: true }, orderBy: { versionNo: "desc" }, take: 1 }, versions: { orderBy: { versionNo: "desc" }, take: 1 } } }),
  ]);
  const count = (t: string) => events.filter((e) => e.type === t).length;
  const closed = convs.filter((c) => c.state === "S5" || c.state === "S6");
  const resolved = convs.filter((c) => c.state === "S5").length;
  const byCustomer = referrals.filter((r) => r.outcomeBasis === "customer_confirmed").length;
  const byAdmin = referrals.filter((r) => r.outcomeBasis === "admin_recorded").length;
  const withReferral = new Set(referrals.map((r) => r.conversationId)).size;
  const now = Date.now();
  const unattended = referrals.filter((r) => r.status === "open" && !r.ownerUserId && now - r.createdAt.getTime() > 30 * 60_000).length;
  const topics = Object.entries(convs.reduce<Record<string, number>>((a, c) => (c.lastTopic ? ((a[c.lastTopic] = (a[c.lastTopic] ?? 0) + 1), a) : a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const durations = events.filter((e) => e.type === "EV-12" && e.durationMs != null).map((e) => e.durationMs!).sort((a, b) => a - b);
  const pct = (p: number) => (durations.length ? durations[Math.min(durations.length - 1, Math.floor(p * durations.length))] : null);
  const cost = events.filter((e) => e.type === "EV-12");
  const stockNow = { in_stock: 0, out_of_stock: 0, unknown: 0 };
  for (const v of variants) {
    if (!v.versions[0]?.isActive) continue;
    const rec = v.inventory[0];
    stockNow[stockOutcome(rec ? { availability: rec.availability, verifiedAt: rec.verifiedAt } : null, settings?.freshnessThresholdMinutes ?? null, new Date()).result]++;
  }
  return {
    empty: convs.length === 0 && events.length === 0,
    missingEvents: failures,
    conversation: {
      opened: convs.length,
      closed: closed.length,
      answered: { assistant: messages.filter((m) => m.sender === "assistant").length, support: messages.filter((m) => m.sender === "support").length },
      topTopics: topics.map(([topic, n]) => ({ topic, n })),
    },
    referral: { rate: convs.length ? withReferral / convs.length : null, withReferral, of: convs.length, unattendedOver30m: unattended, writeErrors: count("EV-10"), byReason: referrals.reduce<Record<string, number>>((a, r) => ((a[r.reason] = (a[r.reason] ?? 0) + 1), a), {}) },
    outcome: { resolutionRate: closed.length ? resolved / closed.length : null, byCustomer, byAdmin, closedUnconfirmed: closed.length - resolved, reopened: count("EV-22") },
    assistant: { responseMs: { median: pct(0.5), p95: pct(0.95), target: 10_000 }, noAnswer: messages.filter((m) => m.answerType === "no_answer").length, templated: messages.filter((m) => m.checkResult === "template").length, modelCalls: cost.length, costToman: cost.some((e) => e.cost == null) ? null : cost.reduce((s, e) => s + Number(e.cost ?? 0), 0) },
    stockNow,
    shopping: { recommendations: count("EV-30"), noResult: count("EV-33"), alternatives: count("EV-31"), outOfStockAsked: events.filter((e) => e.type === "EV-05" && (e.payload as { result?: string } | null)?.result === "out_of_stock").length },
  };
}

/** «استخراج CSV»: one row per event in the range; payload without any message text. */
export async function eventsCsv(from: Date, to: Date) {
  const rows = await db.event.findMany({ where: { occurredAt: { gte: from, lt: to } }, orderBy: { occurredAt: "asc" } });
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["occurred_at", "type", "conversation_id", "actor_type", "duration_ms", "cost_toman", "payload"];
  const lines = rows.map((r) => [r.occurredAt.toISOString(), r.type, r.conversationId, r.actorType, r.durationMs, r.cost == null ? "نامعلوم" : r.cost.toString(), JSON.stringify(r.payload ?? {})].map(esc).join(","));
  return "﻿" + [head.join(","), ...lines].join("\n");
}
