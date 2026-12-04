// Applies bundled SQL migrations once each, in order, inside a transaction.
// An advisory lock stops two server instances from migrating at the same time.
import { Client } from "pg";
import { migrations } from "./migrations.generated";

export async function applyMigrations(connectionString: string, log: (m: string) => void = console.log) {
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query("SELECT pg_advisory_lock(724001)");
    await client.query(`CREATE TABLE IF NOT EXISTS "_sql_migrations" ("name" TEXT PRIMARY KEY, "applied_at" TIMESTAMPTZ NOT NULL DEFAULT now())`);
    const done = new Set((await client.query<{ name: string }>(`SELECT name FROM "_sql_migrations"`)).rows.map((r) => r.name));
    for (const m of migrations) {
      if (done.has(m.name)) continue;
      await client.query("BEGIN");
      try {
        await client.query(m.sql);
        await client.query(`INSERT INTO "_sql_migrations"(name) VALUES ($1)`, [m.name]);
        await client.query("COMMIT");
        log(`applied ${m.name}`);
      } catch (e) {
        await client.query("ROLLBACK");
        throw new Error(`${m.name}: ${(e as Error).message}`);
      }
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock(724001)").catch(() => {});
    await client.end();
  }
}
