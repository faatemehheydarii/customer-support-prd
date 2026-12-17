// Runs once when the server starts (also in Liara's standalone build, which skips npm start).
// Order: migrations → demo seed (only if SEED_DEMO=true and the catalog is empty) → demo stock refresh
// (DEMO_REFRESH=<new value>) → staff accounts from env → v3 hourly mock sync timer.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Jooya's Bale bot: independent of the database; runs in the background.
  if (process.env.BALE_BOT_TOKEN) void import("./server/boot/bale").then((m) => m.baleWebhook((x) => console.log(`[boot] ${x}`)));
  const url = process.env.DATABASE_URL;
  if (!url) { console.warn("[boot] DATABASE_URL is not set — skipping database setup"); return; }
  const log = (m: string) => console.log(`[boot] ${m}`);
  try {
    const { applyMigrations } = await import("./server/boot/migrate");
    await applyMigrations(url, log);
    // Own client here: src/server/db/client is "server-only" and not importable from instrumentation.
    const { PrismaClient } = await import("./generated/prisma/client");
    const { PrismaPg } = await import("@prisma/adapter-pg");
    const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
    if (process.env.SEED_DEMO === "true" && (await db.product.count()) === 0) {
      const { seed } = await import("./server/boot/seed");
      await seed(db);
      log("seeded demo data");
    }
    if (process.env.SEED_DEMO === "true" && (await db.catalogProduct.count()) === 0) {
      const { seedV3 } = await import("./server/boot/seed-v3");
      await seedV3(db, log);
    }
    if (process.env.DEMO_REFRESH) {
      const { demoRefresh } = await import("./server/boot/demo-refresh");
      await demoRefresh(db, process.env.DEMO_REFRESH, log);
    }
    const { bootstrapAccounts } = await import("./server/boot/accounts");
    await bootstrapAccounts(db, log);
    const { attachStoreUsers, syncProductImages } = await import("./server/boot/seed-v3");
    await attachStoreUsers(db);
    await syncProductImages(db);
    // Mock source: hourly sync (US-09-03). One client stays open for the timer.
    const { syncAll } = await import("./server/boot/mock-sync");
    // Sync once at boot too: after a deploy prices must not look stale for an hour (UX-01).
    await syncAll(db).catch((e) => console.error("[sync] failed:", e));
    setInterval(() => syncAll(db).catch((e) => console.error("[sync] failed:", e)), 60 * 60_000).unref();
  } catch (e) {
    console.error("[boot] database setup failed:", e);
  }
}
