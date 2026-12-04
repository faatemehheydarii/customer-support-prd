import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { db } from "@/server/db/client";
import { getMedia } from "@/server/media";
import { logEvent } from "@/server/chat/events";

// Product images (US-08-05, architecture §5.5): JPG, PNG or WebP by content, ≤ 2 MB, ≤ 8 per product.
// Stored as WebP: full (max 1600px) and card (480px). Caller: requireStorePermission("products").
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_PER_PRODUCT = 8;

export async function addProductImage(productId: string, userId: string, file: Buffer, altText: string) {
  if (file.length > MAX_BYTES) return { ok: false as const, error: "حجم تصویر باید حداکثر ۲ مگابایت باشد." };
  const meta = await sharp(file).metadata().catch(() => null);
  if (!meta || !["jpeg", "png", "webp"].includes(meta.format ?? "")) return { ok: false as const, error: "فقط تصویر JPG، PNG یا WebP پذیرفته می‌شود." };
  const count = await db.productImage.count({ where: { productId, approvalStatus: "approved" } });
  if (count >= MAX_PER_PRODUCT) return { ok: false as const, error: "هر محصول حداکثر ۸ تصویر دارد." };
  const id = randomUUID();
  const storageKey = `products/${productId}/${id}.webp`;
  const cardKey = `products/${productId}/${id}-card.webp`;
  const media = getMedia();
  await media.put(storageKey, await sharp(file).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(), "image/webp");
  await media.put(cardKey, await sharp(file).rotate().resize({ width: 480, height: 600, fit: "cover" }).webp({ quality: 78 }).toBuffer(), "image/webp");
  await db.productImage.create({
    data: { id, productId, versionNo: 1, approvalStatus: "approved", storageKey, cardKey, sortOrder: count, isPrimary: count === 0, altText: altText.slice(0, 200), approvedBy: userId, approvedAt: new Date() },
  });
  await logEvent("EV-23", { actorType: "store", payload: { kind: "image", productId, change: "add" } });
  return { ok: true as const, imageId: id };
}

export async function removeProductImage(imageId: string) {
  const img = await db.productImage.findUnique({ where: { id: imageId } });
  if (!img) return { ok: false as const, error: "تصویر پیدا نشد." };
  await db.productImage.delete({ where: { id: imageId } });
  if (img.isPrimary) {
    const next = await db.productImage.findFirst({ where: { productId: img.productId }, orderBy: { sortOrder: "asc" } });
    if (next) await db.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
  }
  await logEvent("EV-23", { actorType: "store", payload: { kind: "image", productId: img.productId, change: "remove" } });
  return { ok: true as const };
}

export async function setPrimaryImage(imageId: string) {
  const img = await db.productImage.findUnique({ where: { id: imageId } });
  if (!img) return { ok: false as const, error: "تصویر پیدا نشد." };
  await db.$transaction([
    db.productImage.updateMany({ where: { productId: img.productId }, data: { isPrimary: false } }),
    db.productImage.update({ where: { id: imageId }, data: { isPrimary: true } }),
  ]);
  return { ok: true as const };
}

export async function listProductImages(productId: string) {
  const rows = await db.productImage.findMany({ where: { productId, approvalStatus: "approved" }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] });
  return rows.map((r) => ({ id: r.id, url: mediaUrl(r.storageKey), cardUrl: mediaUrl(r.cardKey), isPrimary: r.isPrimary, altText: r.altText }));
}

export const mediaUrl = (key: string) => `/api/media/${key}`;

/** Card image per product: the primary upload, else the sample illustration. */
export async function cardImages(): Promise<Record<string, string>> {
  const rows = await db.productImage.findMany({ where: { isPrimary: true, approvalStatus: "approved" }, select: { productId: true, cardKey: true } });
  return Object.fromEntries(rows.map((r) => [r.productId, mediaUrl(r.cardKey)]));
}
