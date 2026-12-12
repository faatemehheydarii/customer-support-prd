// Mock data source (DEC-356, US-09-03): every hour each store's offers are «synced» — prices move a little and
// get a fresh timestamp. The demo stale store keeps failing so «قدیمی» stays visible. Also used by the
// «همگام‌سازی اکنون» button. Real connectors (API / CSV) would plug in here with the same output.
import type { PrismaClient } from "@/generated/prisma/client";

export const FAILING_STORE_SLUG = "bazar-pars";

export async function syncStore(db: PrismaClient, storeId: string) {
  const store = await db.store.findUnique({ where: { id: storeId }, select: { slug: true, active: true, sourceType: true } });
  if (!store?.active || store.sourceType !== "mock") return null;
  const startedAt = new Date();
  if (store.slug === FAILING_STORE_SLUG) {
    return db.syncRun.create({ data: { storeId, source: "mock", startedAt, finishedAt: new Date(), status: "failed", error: "منبع داده پاسخ نداد (شبیه‌سازی)" } });
  }
  const run = await db.syncRun.create({ data: { storeId, source: "mock", startedAt } });
  const offers = await db.offer.findMany({ where: { storeId, source: "mock" }, select: { id: true, price: true } });
  for (const o of offers) {
    const step = [-1, 0, 0, 0, 1][Math.floor(Math.random() * 5)];
    const price = o.price === null ? null : Math.max(10_000, o.price + step * Math.round(o.price * 0.01 / 10_000) * 10_000);
    await db.offer.update({ where: { id: o.id }, data: { price, sourceUpdatedAt: new Date(), syncRunId: run.id } });
  }
  return db.syncRun.update({ where: { id: run.id }, data: { finishedAt: new Date(), readCount: offers.length, updated: offers.length, status: "success" } });
}

export async function syncAll(db: PrismaClient) {
  const stores = await db.store.findMany({ where: { active: true }, select: { id: true } });
  for (const s of stores) await syncStore(db, s.id);
}

/** DS-26: user images are deleted 24 hours after upload (SRC-07 §8.4). */
export async function purgeImages(db: PrismaClient, remove: (key: string) => Promise<void>) {
  const due = await db.userImage.findMany({ where: { deletedAt: null, deleteAfter: { lte: new Date() } }, select: { id: true, storageKey: true } });
  for (const img of due) {
    await remove(img.storageKey).catch(() => undefined);
    await db.userImage.update({ where: { id: img.id }, data: { deletedAt: new Date() } });
  }
  return due.length;
}
