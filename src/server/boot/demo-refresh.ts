// Before a demo: sample stock that was fresh at seed time becomes fresh again (verified = now).
// Records seeded as stale stay stale; records changed in the store panel are not touched.
// Also closes every open support request and conversation, so the admin queue starts empty.
// Trigger: set DEMO_REFRESH in Liara to any new value (e.g. the date) — the restart applies it once.
import type { PrismaClient } from "@/generated/prisma/client";

export async function demoRefresh(db: PrismaClient, value: string, log: (m: string) => void) {
  const done = await db.setupLog.findFirst({ where: { action: "demo_refresh", detail: value } });
  if (done) return;
  const n = await db.$executeRaw`
    UPDATE inventory_record SET verified_at = now()
    WHERE source = 'داده نمونه' AND approval_status = 'approved'
      AND verified_at >= created_at - interval '1 hour'`;
  // v3: mock offers become fresh again, except the store whose source fails on purpose.
  await db.$executeRaw`
    UPDATE offer SET source_updated_at = now() - (random() * interval '30 minutes')
    WHERE source = 'mock' AND store_id NOT IN (SELECT id FROM store WHERE slug = 'bazar-pars')`;
  await db.discrepancy.updateMany({ where: { status: "open", type: "stale" }, data: { status: "closed", closeMethod: "demo_refresh", closedAt: new Date() } });
  // Test chats leave support requests behind; before a demo the queue starts empty (Ava, Dec 15).
  const closed = await db.referral.updateMany({ where: { status: "open" }, data: { status: "closed_unconfirmed", outcomeBasis: "unconfirmed", closeReason: "other", outcomeNote: "بسته شد پیش از دمو", closedBy: "system", closedAt: new Date() } });
  await db.conversation.updateMany({ where: { OR: [{ state: { in: ["S2", "S3", "S4", "S5", "S6"] } }, { hasHumanHistory: true }] }, data: { state: "S1", waitType: null, ownerType: "system", ownerUserId: null, hasHumanHistory: false, clarifyTurns: 0, lastStateChangeAt: new Date() } });
  log(`demo refresh: ${closed.count} open support requests closed`);
  await db.setupLog.create({ data: { action: "demo_refresh", detail: value } });
  log(`demo refresh: ${n} stock records re-stamped`);
}
