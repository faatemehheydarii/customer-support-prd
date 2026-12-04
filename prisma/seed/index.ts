// Synthetic demo data (DEP-13, CON-03): v2 catalog, stock, knowledge, sample orders, settings.
// Source: design/prototype/sample-knowledge-base.md → prisma/seed/data.json.
// Users are never touched here; create them with `npm run account`.
import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

type SeedVariant = { color: string; size: string; stock: "in_stock" | "out_of_stock" | "unknown" };
type SeedProduct = { code: string; name: string; attributes: Record<string, string[]>; price: number; variants: SeedVariant[] };
type SeedData = {
  products: SeedProduct[];
  attributes: { name: string; values: string[]; level: "product" | "variant" }[];
  relations: { from: string; to: string; type: "similar" | "alternative" | "complementary" }[];
  knowledge: { topic: string; question: string; body: string }[];
  orders: { orderCode: string; statusText: string; scenario: string; deliveryDue: string | null; trackingCode: string | null; items: unknown[] }[];
};

const data: SeedData = JSON.parse(readFileSync(join(__dirname, "data.json"), "utf8"));
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const SOURCE = "داده نمونه";
const THRESHOLD_MINUTES = 60; // test value (DEC-310)

export async function wipe() {
  // Order matters only for tables without cascade; users and auth tables are kept.
  await db.$transaction([
    db.event.deleteMany(), db.eventWriteFailure.deleteMany(), db.pendingJob.deleteMany(),
    db.reviewMark.deleteMany(), db.messageRead.deleteMany(), db.message.deleteMany(),
    db.referral.deleteMany(), db.conversation.deleteMany(), db.browserToken.deleteMany(),
    db.discrepancy.deleteMany(), db.inventoryRecord.deleteMany(), db.productRelation.deleteMany(),
    db.productImage.deleteMany(), db.variant.deleteMany(), db.product.deleteMany(),
    db.attributeDef.deleteMany(), db.knowledgeSource.deleteMany(), db.sampleOrder.deleteMany(),
    db.settingChange.deleteMany(), db.testSwitch.deleteMany(), db.storeSettings.deleteMany(),
  ]);
}

export async function seed() {
  const now = new Date();
  const approved = { approvalStatus: "approved" as const, approvedAt: now };

  await db.storeSettings.create({
    data: {
      id: 1,
      storeName: "فروشگاه نمایشی",
      timezone: "Asia/Tehran",
      freshnessThresholdMinutes: THRESHOLD_MINUTES,
      // Sat–Wed 09:00–17:00, Thu/Fri closed (DEC-262). Keys: ISO weekday 1=Mon … 7=Sun.
      workingHours: { "6": ["09:00", "17:00"], "7": ["09:00", "17:00"], "1": ["09:00", "17:00"], "2": ["09:00", "17:00"], "3": ["09:00", "17:00"], "4": null, "5": null },
      responseTimeText: "از آغاز ساعت کاری بعدی",
      altContactText: "تماس با مسئول جلسه آزمون از طریق تسهیل‌گر",
      subscriptionEndsAt: new Date(now.getTime() + 30 * 24 * 3600 * 1000),
    },
  });

  const attrIds: Record<string, string> = {};
  for (const a of data.attributes) {
    const def = await db.attributeDef.create({
      data: { versions: { create: { versionNo: 1, ...approved, name: a.name, valueType: "list", level: a.level, allowedValues: a.values.map((value) => ({ value, synonyms: [] })) } } },
    });
    attrIds[a.name] = def.id;
  }

  const productIds: Record<string, string> = {};
  for (const p of data.products) {
    const attributeValues = Object.fromEntries(Object.entries(p.attributes).map(([k, v]) => [attrIds[k], v]));
    const product = await db.product.create({
      data: { code: p.code, versions: { create: { versionNo: 1, ...approved, name: p.name, attributeValues, price: p.price, source: SOURCE } } },
    });
    productIds[p.code] = product.id;
    for (const v of p.variants) {
      // «نامشخص» in the sample = record verified long before the threshold (stale).
      const verifiedAt = v.stock === "unknown" ? new Date(now.getTime() - 3 * 24 * 3600 * 1000) : now;
      await db.variant.create({
        data: {
          productId: product.id,
          versions: { create: { versionNo: 1, ...approved, size: v.size, color: v.color, source: SOURCE } },
          inventory: { create: { versionNo: 1, approvalStatus: "approved", availability: v.stock === "out_of_stock" ? "out_of_stock" : "in_stock", source: SOURCE, verifiedAt } },
        },
      });
    }
  }

  for (const r of data.relations) {
    await db.productRelation.create({ data: { fromProductId: productIds[r.from], toProductId: productIds[r.to], type: r.type } });
  }

  for (const k of data.knowledge) {
    await db.knowledgeSource.create({ data: { versions: { create: { versionNo: 1, ...approved, topic: k.topic, body: `${k.question}\n${k.body}` } } } });
  }

  for (const o of data.orders) {
    await db.sampleOrder.create({ data: { ...o, deliveryDue: o.deliveryDue ? new Date(o.deliveryDue) : null, items: o.items as object[] } });
  }

  await db.setupLog.create({ data: { action: "seed", detail: `${data.products.length} products, ${data.knowledge.length} knowledge` } });
}

if (process.argv[1]?.endsWith("index.ts")) {
  wipe()
    .then(seed)
    .then(() => console.log("seeded"))
    .finally(() => db.$disconnect())
    .catch((e) => { console.error(e); process.exit(1); });
}
