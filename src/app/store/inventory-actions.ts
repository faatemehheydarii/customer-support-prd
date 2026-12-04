"use server";
import { revalidatePath } from "next/cache";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { closeWithoutFix, saveInventory } from "@/server/store/inventory";

type Result = { ok: true } | { ok: false; error: string };

async function guarded(fn: (userId: string) => Promise<Result>): Promise<Result> {
  try {
    const user = await requireStorePermission("inventory");
    return await fn(user.id);
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, error: e.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی شما به این بخش تغییر کرده است" };
    return { ok: false, error: "ذخیره نشد. دوباره تلاش کنید." };
  }
}

export async function saveInventoryAction(variantId: string, availability: "in_stock" | "out_of_stock", quantity: number | null, approve: boolean, expectedVersion: number | null): Promise<Result> {
  const r = await guarded((uid) => saveInventory(variantId, uid, { availability, quantity }, approve, expectedVersion));
  revalidatePath("/store");
  revalidatePath(`/store/inventory/${variantId}`);
  return r;
}

export async function closeWithoutFixAction(variantId: string, discrepancyId: string, reason: string): Promise<Result> {
  const r = await guarded((uid) => closeWithoutFix(discrepancyId, uid, reason));
  revalidatePath("/store");
  revalidatePath(`/store/inventory/${variantId}`);
  return r;
}
