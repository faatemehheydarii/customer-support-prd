import "server-only";
import { z } from "zod";
import { db } from "@/server/db/client";
import { DEMO_STORE_SLUG } from "@/server/boot/seed-v3";
import { bestOffer } from "@/domain/shop/rank";
import { CATEGORIES, loadShop } from "./data";

// Public read models for the landing page (PRD-05d) and the demo store site (PRD-05e). Owner: Claude.

/** Categories that have at least one active product (L6 on the landing page). */
export async function landingCategories() {
  const used = await db.catalogProduct.groupBy({ by: ["category"], where: { active: true } });
  const keys = new Set(used.map((u) => u.category));
  return CATEGORIES.filter((c) => keys.has(c.key)).map((c) => ({ key: c.key, label: c.label }));
}

/** Catalog for the landing «تجهیز خانه با بودجه» simulator: each product with its lowest fresh price (L8). */
export async function simulatorCatalog() {
  const shop = await loadShop({ kind: "app", store: null });
  const now = new Date();
  return shop.products
    .map((p) => {
      const best = bestOffer(p, now);
      return best?.price ? { slug: p.slug, name: p.name, brand: p.brand, category: p.category, tier: p.qualityTier, imageUrl: p.imageUrl, price: best.price, store: best.storeName } : null;
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
}
export type SimItem = Awaited<ReturnType<typeof simulatorCatalog>>[number];

/** Active partner stores, by name (L1: «فقط فروشگاه‌های همکار»). */
export async function partnerStoreNames() {
  const stores = await db.store.findMany({ where: { active: true }, select: { name: true }, orderBy: { name: "asc" } });
  return stores.map((s) => s.name);
}

/** The demo store, its widget key and its own products with its own price (SCR-31). */
export async function demoStore() {
  const store = await db.store.findUnique({ where: { slug: DEMO_STORE_SLUG }, select: { id: true, name: true, city: true, widgetKey: true, widgetEnabled: true } });
  if (!store) return null;
  const offers = await db.offer.findMany({
    where: { storeId: store.id, urlBroken: false, product: { active: true } },
    include: { product: { select: { slug: true, name: true, brand: true, model: true, category: true, imageUrl: true, specs: true, warranty: true } } },
    orderBy: { product: { category: "asc" } },
  });
  return {
    name: store.name,
    city: store.city,
    widgetKey: store.widgetEnabled ? store.widgetKey : null,
    products: offers.map((o) => ({
      slug: o.product.slug, name: o.product.name, brand: o.product.brand, model: o.product.model,
      category: CATEGORIES.find((c) => c.key === o.product.category)?.label ?? o.product.category,
      imageUrl: o.product.imageUrl, specs: o.product.specs as Record<string, string>, warranty: o.warranty ?? o.product.warranty,
      price: o.price, availability: o.availability, updatedAt: o.sourceUpdatedAt?.toISOString() ?? null,
    })),
  };
}

/** One product of the demo store, by slug (SCR-31 product page). */
export async function demoStoreProduct(slug: string) {
  const store = await demoStore();
  const product = store?.products.find((p) => p.slug === slug);
  return store && product ? { store, product } : null;
}

/** Landing «درخواست همکاری» form (Q-56). */
export const partnerRequestSchema = z.object({
  name: z.string().trim().min(2).max(80),
  storeName: z.string().trim().min(2).max(120),
  city: z.string().trim().max(60).default(""),
  contact: z.string().trim().min(5).max(120),
  message: z.string().trim().max(1000).default(""),
});
export type PartnerRequestInput = z.input<typeof partnerRequestSchema>;

export async function createPartnerRequest(input: PartnerRequestInput) {
  const parsed = partnerRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "نام، نام فروشگاه و راه تماس را درست بنویسید." };
  await db.partnerRequest.create({ data: parsed.data });
  return { ok: true as const };
}
