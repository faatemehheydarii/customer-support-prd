// v3 synthetic demo data (CH-70; DEC-352..358): stores, branches, catalog products, offers, sync runs.
// Source: scripts/db/v3-sample-data.py → prisma/seed/v3-data.json.
// Runs at boot when SEED_DEMO=true and the v3 catalog is empty. It also clears the v2 demo conversations
// and knowledge (synthetic data only) so the demo starts clean. Users are kept; store users without a
// store are attached to the demo widget store.
import { randomBytes } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import raw from "../../../prisma/seed/v3-data.json";

type SeedStore = {
  slug: string; name: string; kind: "online" | "physical" | "both"; city: string; website: string; supportHours: string;
  domains: string[]; policies: Record<string, string>;
  branches: { name: string; city: string; address: string; hours: string }[];
};
type SeedProduct = {
  slug: string; name: string; brand: string; model: string; category: string; specs: Record<string, string>;
  widthCm: number; depthCm: number; heightCm: number; style: string; colors: string[]; qualityTier: number;
  imageUrl: string | null; guides: { title: string; body: string }[]; warranty: string;
};
type SeedOffer = {
  store: string; product: string; price: number; availability: "in_stock" | "out_of_stock"; url: string;
  warranty: string | null; shipping: string; delivery: string | null;
};
export type V3Data = {
  categories: Record<string, { label: string; size: "large" | "small"; compare: string[] }>;
  stores: SeedStore[]; products: SeedProduct[]; offers: SeedOffer[];
};
export const v3Data = raw as unknown as V3Data;

/** The store whose widget runs on /demo-store (PRD-05e). */
export const DEMO_STORE_SLUG = "khane-lux";
/** This store's last sync fails in the demo, so «قدیمی» shows up (AC-09-02-2). */
const STALE_STORE_SLUG = "bazar-pars";

const PLATFORM_KNOWLEDGE = [
  { topic: "درباره دستیار", body: "این دستیار از میان فروشگاه‌های همکار، محصول مناسب نیاز و بودجه شما را پیدا می‌کند، مقایسه می‌کند و به سؤال‌های استفاده و گارانتی پاسخ می‌دهد. سفارش و پرداخت در سایت خود فروشگاه انجام می‌شود." },
  { topic: "قیمت و موجودی", body: "قیمت و موجودی هر فروشگاه هر یک ساعت به‌روز می‌شود و زمان آخرین به‌روزرسانی کنار آن نوشته شده است. اگر داده قدیمی باشد، موجودی «نامشخص» اعلام می‌شود." },
  { topic: "تصویر ارسالی", body: "تصویری که برای توضیح سلیقه‌تان می‌فرستید فقط برای همین گفت‌وگو استفاده و پس از ۲۴ ساعت به‌طور خودکار پاک می‌شود." },
  { topic: "پیگیری سفارش", body: "سفارش در سایت فروشگاه ثبت می‌شود؛ برای پیگیری با همان فروشگاه تماس بگیرید. اگر بخواهید، درخواست شما را برای همکاران پشتیبانی ثبت می‌کنم." },
];

export async function seedV3(db: PrismaClient, log: (m: string) => void = console.log) {
  const now = Date.now();
  const minutesAgo = (m: number) => new Date(now - m * 60_000);

  // Clean v2 demo activity and knowledge (synthetic).
  await db.$transaction([
    db.event.deleteMany(), db.pendingJob.deleteMany(), db.reviewMark.deleteMany(), db.messageRead.deleteMany(),
    db.message.deleteMany(), db.referral.deleteMany(), db.conversation.deleteMany(), db.browserToken.deleteMany(),
    db.knowledgeSource.deleteMany(), db.sampleOrder.deleteMany(),
  ]);
  for (const k of PLATFORM_KNOWLEDGE) {
    await db.knowledgeSource.create({
      data: { versions: { create: { versionNo: 1, approvalStatus: "approved", approvedAt: new Date(), topic: k.topic, body: k.body } } },
    });
  }

  const storeIds: Record<string, string> = {};
  for (const s of v3Data.stores) {
    const store = await db.store.create({
      data: {
        slug: s.slug, name: s.name, kind: s.kind, city: s.city, website: s.website, supportHours: s.supportHours,
        policies: s.policies, widgetKey: `wk_${randomBytes(9).toString("hex")}`, widgetDomains: s.domains,
        widgetWelcome: `سلام! به ${s.name} خوش آمدید. بگویید دنبال چه هستید تا از محصولات ما مناسب‌ترین را پیشنهاد بدهم.`,
        branches: { create: s.branches.map((b) => ({ ...b, verifiedAt: new Date() })) },
      },
    });
    storeIds[s.slug] = store.id;
  }

  const productIds: Record<string, string> = {};
  for (const p of v3Data.products) {
    const row = await db.catalogProduct.create({ data: p });
    productIds[p.slug] = row.id;
  }

  for (const s of v3Data.stores) {
    const stale = s.slug === STALE_STORE_SLUG;
    const run = await db.syncRun.create({
      data: {
        storeId: storeIds[s.slug], source: "mock", startedAt: minutesAgo(stale ? 200 : 25), finishedAt: minutesAgo(stale ? 199 : 24),
        status: "success", readCount: 0, updated: 0,
      },
    });
    const offers = v3Data.offers.filter((o) => o.store === s.slug);
    for (const [i, o] of offers.entries()) {
      await db.offer.create({
        data: {
          storeId: storeIds[o.store], productId: productIds[o.product], price: o.price, availability: o.availability, url: o.url,
          warranty: o.warranty, shipping: o.shipping, delivery: o.delivery, source: "mock", syncRunId: run.id,
          sourceUpdatedAt: minutesAgo(stale ? 200 + i : 5 + ((i * 7) % 50)),
        },
      });
    }
    await db.syncRun.update({ where: { id: run.id }, data: { readCount: offers.length, updated: offers.length } });
    if (stale) {
      await db.syncRun.create({
        data: { storeId: storeIds[s.slug], source: "mock", startedAt: minutesAgo(40), finishedAt: minutesAgo(40), status: "failed", error: "منبع داده پاسخ نداد (شبیه‌سازی)" },
      });
    }
  }

  await db.setupLog.create({ data: { action: "seed_v3", detail: `${v3Data.products.length} products, ${v3Data.offers.length} offers` } });
  log(`seeded v3: ${v3Data.stores.length} stores, ${v3Data.products.length} products, ${v3Data.offers.length} offers`);
}

/** Store-panel users without a store belong to the demo widget store (DEC-368). Runs every boot. */
export async function attachStoreUsers(db: PrismaClient) {
  const demo = await db.store.findUnique({ where: { slug: DEMO_STORE_SLUG }, select: { id: true } });
  if (demo) await db.user.updateMany({ where: { storeRole: { not: null }, storeId: null }, data: { storeId: demo.id } });
}

/** Product photos follow the seed file (2026-12-12: remote product photos). Runs every boot; changes nothing when equal. */
export async function syncProductImages(db: PrismaClient) {
  for (const p of v3Data.products) {
    // A wrong photo is removed by setting it to null in the seed file (Saeed, Dec 14: KGN-39 showed a tea maker).
    if (p.imageUrl) await db.catalogProduct.updateMany({ where: { slug: p.slug, NOT: { imageUrl: p.imageUrl } }, data: { imageUrl: p.imageUrl } });
    else await db.catalogProduct.updateMany({ where: { slug: p.slug, NOT: { imageUrl: null } }, data: { imageUrl: null } });
  }
}
