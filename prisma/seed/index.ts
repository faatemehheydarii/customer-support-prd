// CLI: npm run db:seed — wipes demo data (not users) and reseeds. Logic lives in src/server/boot/seed.ts.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";
import { seed, wipe } from "../../src/server/boot/seed";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

wipe(db)
  .then(() => seed(db))
  .then(() => console.log("seeded"))
  .finally(() => db.$disconnect())
  .catch((e) => { console.error(e); process.exit(1); });
