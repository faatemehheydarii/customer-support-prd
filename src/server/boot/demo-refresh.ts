// Before a demo: sample stock that was fresh at seed time becomes fresh again (verified = now).
// Records seeded as stale stay stale; records changed in the store panel are not touched.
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
  await db.setupLog.create({ data: { action: "demo_refresh", detail: value } });
  log(`demo refresh: ${n} stock records re-stamped`);
}
