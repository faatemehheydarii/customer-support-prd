import "server-only";
import { db } from "@/server/db/client";
import { v3Data } from "@/server/boot/seed-v3";
import type { CategoryInfo, ShopProduct, ShopStore, ShopVocabulary } from "@/domain/shop/types";

// v3 data for one channel (EP-11): the app sees every active store; a widget only its host store.
// Scope is applied here, on the server (SRC-07 §8.5; ND-44).

export const CATEGORIES: CategoryInfo[] = Object.entries(v3Data.categories).map(([key, c]) => ({ key, ...c }));
export const categoryLabel = (key?: string | null) => CATEGORIES.find((c) => c.key === key)?.label ?? key ?? "";

export type Channel = { kind: "app"; store: null } | { kind: "widget"; store: ShopStore & { widgetWelcome: string } };

/** Widget public key → host store, if the widget exists and is on (FR-35). */
export async function resolveChannel(widgetKey?: string | null): Promise<Channel | null> {
  if (!widgetKey) return { kind: "app", store: null };
  const s = await db.store.findUnique({ where: { widgetKey }, include: { branches: { where: { active: true } } } });
  if (!s || !s.active || !s.widgetEnabled) return null;
  return { kind: "widget", store: { ...toStore(s), widgetWelcome: s.widgetWelcome } };
}

function toStore(s: { id: string; slug: string; name: string; kind: ShopStore["kind"]; city: string; supportHours: string; policies: unknown; branches: { name: string; city: string; address: string; hours: string; mapUrl: string }[] }): ShopStore {
  return {
    id: s.id, slug: s.slug, name: s.name, kind: s.kind, city: s.city, supportHours: s.supportHours,
    policies: (s.policies ?? {}) as Record<string, string>,
    branches: s.branches.map((b) => ({ name: b.name, city: b.city, address: b.address, hours: b.hours, mapUrl: b.mapUrl })),
  };
}

export async function loadShop(channel: Channel) {
  const storeFilter = channel.kind === "widget" ? { id: channel.store.id } : { active: true };
  const [stores, products, lastRuns, knowledge] = await Promise.all([
    db.store.findMany({ where: storeFilter, include: { branches: { where: { active: true } } }, orderBy: { name: "asc" } }),
    db.catalogProduct.findMany({
      where: { active: true, offers: { some: { store: storeFilter } } },
      include: { offers: { where: { store: storeFilter }, include: { store: { select: { slug: true, name: true, freshnessMinutes: true } } } } },
    }),
    db.syncRun.findMany({ where: { store: storeFilter }, orderBy: { startedAt: "desc" }, distinct: ["storeId"], select: { storeId: true, status: true } }),
    db.knowledgeVersion.findMany({ where: { approvalStatus: "approved" }, orderBy: [{ sourceId: "asc" }, { versionNo: "desc" }], distinct: ["sourceId"], select: { topic: true, body: true } }),
  ]);
  const failed = new Set(lastRuns.filter((r) => r.status === "failed").map((r) => r.storeId));

  const shopProducts: ShopProduct[] = products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, brand: p.brand, model: p.model, category: p.category,
    specs: (p.specs ?? {}) as Record<string, string>, widthCm: p.widthCm, depthCm: p.depthCm, heightCm: p.heightCm,
    style: p.style, colors: p.colors, qualityTier: p.qualityTier, imageUrl: p.imageUrl,
    guides: (p.guides ?? []) as { title: string; body: string }[], warranty: p.warranty,
    offers: p.offers.map((o) => ({
      storeId: o.storeId, storeSlug: o.store.slug, storeName: o.store.name, price: o.price, availability: o.availability,
      url: o.url, urlBroken: o.urlBroken, warranty: o.warranty, shipping: o.shipping, delivery: o.delivery,
      updatedAt: o.sourceUpdatedAt, thresholdMinutes: o.store.freshnessMinutes, sourceFailed: failed.has(o.storeId), conflicting: o.conflicting,
    })),
  }));
  const shopStores = stores.map(toStore);
  const vocabulary: ShopVocabulary = {
    categories: CATEGORIES,
    brands: [...new Set(shopProducts.map((p) => p.brand))],
    styles: [...new Set(shopProducts.map((p) => p.style).filter((s): s is string => !!s))],
    colors: [...new Set(shopProducts.flatMap((p) => p.colors))],
    products: shopProducts.map((p) => ({ slug: p.slug, name: p.name, brand: p.brand, model: p.model })),
    stores: shopStores.map((s) => ({ slug: s.slug, name: s.name })),
    topics: [...new Set(knowledge.map((k) => k.topic))],
  };
  return { products: shopProducts, stores: shopStores, knowledge, vocabulary, categories: CATEGORIES };
}
export type ShopData = Awaited<ReturnType<typeof loadShop>>;
