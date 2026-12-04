"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { productDetail, saveProduct, saveVariant } from "@/server/store/catalog";

type ActionError = { ok: false; error: string };
type ProductActionResult = { ok: true; productId: string; versionNo: number } | ActionError;
type VariantActionResult = { ok: true; variantId: string } | ActionError;

const productSchema = z.object({
  name: z.string().trim().min(1, "نام محصول را بنویسید."),
  attributes: z.record(z.string(), z.array(z.string())),
  price: z.number().int().nonnegative().nullable(),
  discount: z.number().int().min(0).max(100).nullable(),
  isActive: z.boolean(),
});

const variantSchema = z.object({
  color: z.string().trim().min(1, "رنگ و سایز را بنویسید."),
  size: z.string().trim().min(1, "رنگ و سایز را بنویسید."),
  isActive: z.boolean(),
});

function accessError(error: unknown): ActionError | null {
  if (!(error instanceof AccessError)) return null;
  return {
    ok: false,
    error: error.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی شما به این بخش تغییر کرده است.",
  };
}

export async function saveProductAction(
  productId: unknown,
  input: unknown,
  approve: unknown,
  expectedVersion: unknown,
): Promise<ProductActionResult> {
  type StoreUser = Awaited<ReturnType<typeof requireStorePermission>>;
  let user: StoreUser;
  try {
    user = await requireStorePermission("products");
  } catch (error) {
    const denied = accessError(error);
    if (denied) return denied;
    throw error;
  }

  if (productId !== null && (typeof productId !== "string" || !productId)) {
    return { ok: false, error: "محصول معتبر نیست." };
  }
  if (
    typeof approve !== "boolean" ||
    (expectedVersion !== null && (typeof expectedVersion !== "number" || !Number.isInteger(expectedVersion) || expectedVersion < 1))
  ) {
    return { ok: false, error: "اطلاعات نسخه معتبر نیست." };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    if (field === "name") return { ok: false, error: "نام محصول را بنویسید." };
    if (field === "price") return { ok: false, error: "قیمت باید عددی صحیح و دست‌کم صفر باشد." };
    if (field === "discount") return { ok: false, error: "تخفیف باید عددی صحیح بین صفر و ۱۰۰ باشد." };
    return { ok: false, error: "ویژگی‌های محصول را بررسی کنید." };
  }

  try {
    const result = await saveProduct(productId, user.id, parsed.data, approve, expectedVersion);
    if (result.ok) revalidatePath("/store/products");
    return result;
  } catch (error) {
    console.error("[store.products] save product failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, error: "ذخیره محصول انجام نشد. دوباره تلاش کنید." };
  }
}

export async function saveVariantAction(
  productId: unknown,
  variantId: unknown,
  input: unknown,
): Promise<VariantActionResult> {
  type StoreUser = Awaited<ReturnType<typeof requireStorePermission>>;
  let user: StoreUser;
  try {
    user = await requireStorePermission("products");
  } catch (error) {
    const denied = accessError(error);
    if (denied) return denied;
    throw error;
  }

  if (typeof productId !== "string" || !productId || (variantId !== null && (typeof variantId !== "string" || !variantId))) {
    return { ok: false, error: "محصول یا گونه معتبر نیست." };
  }

  const parsed = variantSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "رنگ و سایز را بررسی کنید." };

  try {
    if (variantId) {
      const product = await productDetail(productId);
      if (!product || !product.variants.some((variant) => variant.id === variantId)) {
        return { ok: false, error: "این گونه متعلق به این محصول نیست." };
      }
    }

    const result = await saveVariant(productId, variantId, user.id, parsed.data);
    if (result.ok) {
      revalidatePath("/store/products");
      revalidatePath(`/store/inventory/${result.variantId}`);
    }
    return result;
  } catch (error) {
    console.error("[store.products] save variant failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, error: "ذخیره گونه انجام نشد. دوباره تلاش کنید." };
  }
}
