// CLI: npm run db:migrate — applies prisma/sql (via the bundled copy). The deployed server also runs this at boot.
import "dotenv/config";
import { applyMigrations } from "../../src/server/boot/migrate";

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL is not set — skipping migrations");
} else {
  applyMigrations(process.env.DATABASE_URL).catch((e) => { console.error(e); process.exit(1); });
}
