// Runs once when the server starts (also in Liara's standalone build, which skips npm start).
// Order: migrations → demo seed (only if SEED_DEMO=true and the catalog is empty) → demo stock refresh
// (DEMO_REFRESH=<new value>) → staff accounts from env.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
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
    if (process.env.DEMO_REFRESH) {
      const { demoRefresh } = await import("./server/boot/demo-refresh");
      await demoRefresh(db, process.env.DEMO_REFRESH, log);
    }
    const { bootstrapAccounts } = await import("./server/boot/accounts");
    await bootstrapAccounts(db, log);
    await db.$disconnect();
  } catch (e) {
    console.error("[boot] database setup failed:", e);
  }
}
