import "server-only";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";
import { stockOutcome } from "@/domain/rules/stock";
import { cardImages } from "./images";

// SCR-22 products and variants, SCR-28 catalog attributes (PRD-05c, US-05-03, US-08-05).
// Read: requireStoreRole(). Write: requireStorePermission("products"). Every change is a new version;
// the assistant reads only the latest approved version (DEC-307, DEC-313).

async function attributeNames() {
  const defs = await db.attributeDef.findMany({ include: { versions: { where: { approvalStatus: "approved" }, orderBy: { versionNo: "desc" }, take: 1 } } });
  return defs.filter((d) => d.versions[0]).map((d) => ({ id: d.id, name: d.versions[0].name, values: (d.versions[0].allowedValues as { value: string }[]).map((x) => x.value), level: d.versions[0].level, isActive: d.versions[0].isActive }));
}
export const listAttributes = attributeNames;

/** SCR-22 list view. tab: active | inactive | all. */
export async function listProducts(tab: "active" | "inactive" | "all" = "active", search = "") {
  const images = await cardImages();
  const products = await db.product.findMany({
    orderBy: { code: "asc" },
    include: { versions: { orderBy: { versionNo: "desc" } }, variants: { select: { id: true } } },
  });
  return products
    .map((p) => {
      const approved = p.versions.find((v) => v.approvalStatus === "approved");
      const pending = p.versions[0]?.approvalStatus === "draft";
      const v = approved ?? p.versions[0];
      return { id: p.id, code: p.code, name: v?.name ?? "", isActive: approved?.isActive ?? false, variantCount: p.variants.length, lastApprovedAt: approved?.approvedAt?.toISOString() ?? null, pendingApproval: pending, image: images[p.id] ?? `/products/${p.code}.svg` };
    })
    .filter((p) => (tab === "all" || (tab === "active") === p.isActive) && (!search || p.name.includes(search.trim())));
}

/** SCR-22 edit view: approved values, pending draft, variants with the assistant's stock result, history. */
export async function productDetail(productId: string) {
  const p = await db.product.findUnique({
    where: { id: productId },
    include: {
      versions: { orderBy: { versionNo: "desc" } },
      variants: { include: { versions: { orderBy: { versionNo: "desc" } }, inventory: { where: { approvalStatus: "approved", activeInCheck: true }, orderBy: { versionNo: "desc" }, take: 1 } } },
    },
  });
  if (!p) return null;
  const attrs = await attributeNames();
  const name = (vals: unknown) => Object.fromEntries(Object.entries((vals ?? {}) as Record<string, string[]>).map(([id, v]) => [attrs.find((a) => a.id === id)?.name ?? id, v]));
  const settings = await db.storeSettings.findUnique({ where: { id: 1 } });
  const approved = p.versions.find((v) => v.approvalStatus === "approved") ?? null;
  const draft = p.versions[0]?.approvalStatus === "draft" ? p.versions[0] : null;
  const show = (v: typeof approved) => v && { version: v.versionNo, name: v.name, attributes: name(v.attributeValues), price: v.price, discount: v.discount, isActive: v.isActive, approvedAt: v.approvedAt?.toISOString() ?? null, rowVersion: v.versionNo };
  return {
    id: p.id,
    code: p.code,
    image: (await cardImages())[p.id] ?? `/products/${p.code}.svg`,
    approved: show(approved),
    draft: show(draft),
    variants: p.variants.map((x) => {
      const a = x.versions.find((v) => v.approvalStatus === "approved") ?? x.versions[0];
      const rec = x.inventory[0];
      return { id: x.id, color: a?.color ?? "", size: a?.size ?? "", isActive: !!a?.isActive && a.approvalStatus === "approved", stock: stockOutcome(rec ? { availability: rec.availability, verifiedAt: rec.verifiedAt } : null, settings?.freshnessThresholdMinutes ?? null, new Date()).result, hasInventory: !!rec };
    }),
    history: p.versions.filter((v) => v.approvalStatus === "approved").map((v) => ({ version: v.versionNo, at: v.approvedAt?.toISOString() ?? v.createdAt.toISOString(), by: v.approvedBy ?? v.source })),
  };
}

type ProductInput = { name: string; attributes: Record<string, string[]>; price?: number | null; discount?: number | null; isActive: boolean };

/** Create (productId = null) or change a product. approve=false keeps it as a draft. */
export async function saveProduct(productId: string | null, userId: string, input: ProductInput, approve: boolean, expectedVersion: number | null) {
  if (!input.name.trim()) return { ok: false as const, error: "نام محصول را بنویسید." };
  if (input.price != null && (!Number.isInteger(input.price) || input.price < 0)) return { ok: false as const, error: "قیمت باید عددی صحیح و مثبت باشد." };
  const attrs = await attributeNames();
  const attributeValues: Record<string, string[]> = {};
  for (const [k, vals] of Object.entries(input.attributes)) {
    const a = attrs.find((x) => x.name === k);
    if (!a) return { ok: false as const, error: `ویژگی «${k}» در فهرست ویژگی‌های کاتالوگ نیست.` };
    const bad = vals.find((v) => !a.values.includes(v));
    if (bad) return { ok: false as const, error: `مقدار «${bad}» برای «${k}» مجاز نیست.` };
    if (vals.length) attributeValues[a.id] = vals;
  }
  const res = await db.$transaction(async (tx) => {
    let id = productId;
    if (!id) id = (await tx.product.create({ data: { code: `P-${Date.now().toString().slice(-6)}` } })).id;
    const last = await tx.productVersion.findFirst({ where: { productId: id }, orderBy: { versionNo: "desc" } });
    const lastApproved = await tx.productVersion.findFirst({ where: { productId: id, approvalStatus: "approved" }, orderBy: { versionNo: "desc" } });
    if (productId && (lastApproved?.versionNo ?? null) !== expectedVersion) return { ok: false as const, error: "ویرایش هم‌زمان: این محصول را کس دیگری تغییر داده است." };
    const versionNo = (last?.versionNo ?? 0) + 1;
    await tx.productVersion.create({
      data: { productId: id, versionNo, approvalStatus: approve ? "approved" : "draft", name: input.name.trim(), attributeValues, price: input.price ?? null, discount: input.discount ?? null, isActive: input.isActive, source: "پنل فروشگاه", createdBy: userId, approvedBy: approve ? userId : null, approvedAt: approve ? new Date() : null },
    });
    return { ok: true as const, productId: id, versionNo };
  });
  if (res.ok) await logEvent("EV-23", { actorType: "store", payload: { kind: "product", productId: res.productId, change: approve ? "approved" : "draft", version: res.versionNo } });
  return res;
}

/**
 * Add a variant (inactive) or change one. A variant becomes active only with an approved stock record
 * (DEC-313): activate after saveInventory().
 */
export async function saveVariant(productId: string, variantId: string | null, userId: string, input: { color: string; size: string; isActive: boolean }) {
  if (!input.color.trim() || !input.size.trim()) return { ok: false as const, error: "رنگ و سایز را بنویسید." };
  if (input.isActive && variantId) {
    const rec = await db.inventoryRecord.findFirst({ where: { variantId, approvalStatus: "approved" } });
    if (!rec) return { ok: false as const, error: "پیش از فعال‌سازی، موجودی این گونه را ثبت و تأیید کنید." };
  }
  const id = variantId ?? (await db.variant.create({ data: { productId } })).id;
  const last = await db.variantVersion.findFirst({ where: { variantId: id }, orderBy: { versionNo: "desc" } });
  await db.variantVersion.create({
    data: { variantId: id, versionNo: (last?.versionNo ?? 0) + 1, approvalStatus: "approved", color: input.color.trim(), size: input.size.trim(), isActive: variantId ? input.isActive : false, source: "پنل فروشگاه", approvedBy: userId, approvedAt: new Date() },
  });
  await logEvent("EV-23", { actorType: "store", payload: { kind: "variant", variantId: id, change: variantId ? "edit" : "add" } });
  return { ok: true as const, variantId: id };
}

/** SCR-28: add values to an attribute or add a new attribute (new approved version). */
export async function saveAttribute(attributeId: string | null, userId: string, input: { name: string; values: string[]; level: "product" | "variant"; isActive: boolean }) {
  const values = [...new Set(input.values.map((v) => v.trim()).filter(Boolean))];
  if (!input.name.trim() || !values.length) return { ok: false as const, error: "نام ویژگی و دست‌کم یک مقدار لازم است." };
  const id = attributeId ?? (await db.attributeDef.create({ data: {} })).id;
  const last = await db.attributeDefVersion.findFirst({ where: { attributeId: id }, orderBy: { versionNo: "desc" } });
  await db.attributeDefVersion.create({
    data: { attributeId: id, versionNo: (last?.versionNo ?? 0) + 1, approvalStatus: "approved", name: input.name.trim(), valueType: "list", level: input.level, isActive: input.isActive, allowedValues: values.map((value) => ({ value, synonyms: [] })), approvedBy: null, approvedAt: new Date() },
  });
  await logEvent("EV-23", { actorType: "store", payload: { kind: "attribute", attributeId: id, by: userId } });
  return { ok: true as const, attributeId: id };
}
