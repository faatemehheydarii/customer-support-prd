import "server-only";
import { z } from "zod";
import { db } from "@/server/db/client";
import { syncStore } from "@/server/boot/mock-sync";
import { logEvent } from "@/server/chat/events";
import { categoryLabel } from "@/server/shop/data";

// v3 store panel data (PRD-05c §5c.v3). Every function takes the user's storeId: data of other stores is never read (SRC-07 §8.5).

export async function storeOf(storeId: string) {
  return db.store.findUnique({ where: { id: storeId }, include: { branches: { orderBy: { name: "asc" } } } });
}

/** SCR-20 «وضعیت داده»: last sync runs, stale and broken offers. */
export async function dataStatus(storeId: string) {
  const [store, runs, offers] = await Promise.all([
    db.store.findUnique({ where: { id: storeId }, select: { name: true, sourceType: true, freshnessMinutes: true } }),
    db.syncRun.findMany({ where: { storeId }, orderBy: { startedAt: "desc" }, take: 8 }),
    db.offer.findMany({ where: { storeId }, select: { sourceUpdatedAt: true, urlBroken: true, conflicting: true, availability: true } }),
  ]);
  if (!store) return null;
  const now = Date.now();
  const lastFailed = runs[0]?.status === "failed";
  const stale = offers.filter((o) => lastFailed || !o.sourceUpdatedAt || now - o.sourceUpdatedAt.getTime() > store.freshnessMinutes * 60_000).length;
  return {
    ...store,
    runs: runs.map((r) => ({ id: r.id, startedAt: r.startedAt.toISOString(), status: r.status, read: r.readCount, updated: r.updated, rejected: r.rejected, error: r.error })),
    counts: { total: offers.length, stale, broken: offers.filter((o) => o.urlBroken).length, conflicting: offers.filter((o) => o.conflicting).length, outOfStock: offers.filter((o) => o.availability === "out_of_stock").length },
  };
}

export async function syncNow(storeId: string, userId: string) {
  const run = await syncStore(db, storeId);
  await logEvent("EV-37", { actorType: "store", payload: { storeId, userId, status: run?.status ?? "skipped" } });
  return run;
}

/** SCR-21 «پیشنهادهای فروش» (read-only; changes come from the data source). */
export async function listOffers(storeId: string, filter: "all" | "stale" | "out_of_stock", q: string) {
  const store = await db.store.findUnique({ where: { id: storeId }, select: { freshnessMinutes: true } });
  const last = await db.syncRun.findFirst({ where: { storeId }, orderBy: { startedAt: "desc" }, select: { status: true } });
  const rows = await db.offer.findMany({
    where: { storeId, ...(q ? { product: { OR: [{ name: { contains: q } }, { model: { contains: q, mode: "insensitive" } }] } } : {}) },
    include: { product: { select: { name: true, brand: true, model: true, category: true } } },
    orderBy: [{ product: { category: "asc" } }, { product: { name: "asc" } }],
  });
  const now = Date.now();
  return rows
    .map((o) => {
      const stale = last?.status === "failed" || !o.sourceUpdatedAt || now - o.sourceUpdatedAt.getTime() > (store?.freshnessMinutes ?? 120) * 60_000;
      return {
        id: o.id, product: o.product.name, model: `${o.product.brand} ${o.product.model}`, category: categoryLabel(o.product.category),
        price: o.price, availability: o.availability, url: o.url, urlBroken: o.urlBroken, warranty: o.warranty, shipping: o.shipping,
        updatedAt: o.sourceUpdatedAt?.toISOString() ?? null, stale, source: o.source,
      };
    })
    .filter((o) => filter === "all" || (filter === "stale" ? o.stale : o.availability === "out_of_stock"));
}

// ---------- branches (SCR-34) ----------
export const branchSchema = z.object({
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().min(5).max(300),
  hours: z.string().trim().max(120).default(""),
  mapUrl: z.union([z.literal(""), z.url().max(500)]).default(""),
  active: z.boolean().default(true),
});

export async function saveBranch(storeId: string, branchId: string | null, input: unknown) {
  const p = branchSchema.safeParse(input);
  if (!p.success) return { ok: false as const, error: "نام، شهر و نشانی را کامل بنویسید؛ پیوند نقشه باید نشانی وب باشد." };
  if (branchId) {
    const r = await db.branch.updateMany({ where: { id: branchId, storeId }, data: { ...p.data, verifiedAt: new Date() } });
    if (!r.count) return { ok: false as const, error: "شعبه پیدا نشد." };
  } else {
    await db.branch.create({ data: { ...p.data, storeId, verifiedAt: new Date() } });
  }
  return { ok: true as const };
}

// ---------- policies (store knowledge for the assistant) ----------
export const policiesSchema = z.object({
  shipping: z.string().trim().max(600).default(""),
  returns: z.string().trim().max(600).default(""),
  payment: z.string().trim().max(600).default(""),
  supportHours: z.string().trim().max(120).default(""),
});

export async function savePolicies(storeId: string, input: unknown) {
  const p = policiesSchema.safeParse(input);
  if (!p.success) return { ok: false as const, error: "متن‌ها طولانی‌اند." };
  const { supportHours, ...policies } = p.data;
  await db.store.update({ where: { id: storeId }, data: { policies, supportHours } });
  return { ok: true as const };
}

// ---------- widget (SCR-35) and data source ----------
const domain = z.string().trim().toLowerCase().regex(/^(localhost|([a-z0-9-]+\.)+[a-z]{2,})$/);
export const widgetSchema = z.object({
  enabled: z.boolean(),
  domains: z.array(domain).max(10),
  welcome: z.string().trim().max(300),
  freshnessMinutes: z.number().int().min(60).max(240),
});

export async function saveWidget(storeId: string, input: unknown) {
  const p = widgetSchema.safeParse(input);
  if (!p.success) return { ok: false as const, error: "دامنه‌ها را بدون https و مسیر بنویسید (مثل shop.example.com)؛ آستانه تازگی بین ۶۰ تا ۲۴۰ دقیقه است." };
  await db.store.update({ where: { id: storeId }, data: { widgetEnabled: p.data.enabled, widgetDomains: p.data.domains, widgetWelcome: p.data.welcome, freshnessMinutes: p.data.freshnessMinutes } });
  return { ok: true as const };
}

/** Admin: landing-page partner requests (Q-56). */
export async function partnerRequests() {
  return db.partnerRequest.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
}
export async function markPartnerHandled(id: string) {
  await db.partnerRequest.update({ where: { id }, data: { handled: true } });
}
