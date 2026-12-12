"use server";

import { revalidatePath } from "next/cache";
import { AccessError, requireStoreManager, requireStorePermission } from "@/server/auth/guards";
import { saveBranch, savePolicies, saveWidget, syncNow } from "@/server/store/v3";

// v3 store panel actions (PRD-05c §5c.v3). The user's own store only; permission checked here (ND-xx, DEC-368).
export type V3Result = { ok: true } | { ok: false; error: string };

async function guard<T>(fn: () => Promise<T>): Promise<T | { ok: false; error: string }> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, error: e.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی ویرایش این بخش را ندارید." };
    throw e;
  }
}

const noStore = { ok: false as const, error: "حساب شما به فروشگاهی وصل نیست." };

export async function syncNowAction(): Promise<V3Result> {
  return guard(async () => {
    const u = await requireStorePermission("inventory");
    if (!u.storeId) return noStore;
    const run = await syncNow(u.storeId, u.id);
    revalidatePath("/store");
    return run?.status === "failed" ? { ok: false as const, error: run.error ?? "همگام‌سازی شکست خورد." } : { ok: true as const };
  });
}

export async function saveBranchAction(branchId: string | null, input: unknown): Promise<V3Result> {
  return guard(async () => {
    const u = await requireStorePermission("products");
    if (!u.storeId) return noStore;
    const r = await saveBranch(u.storeId, branchId, input);
    revalidatePath("/store/branches");
    return r;
  });
}

export async function savePoliciesAction(input: unknown): Promise<V3Result> {
  return guard(async () => {
    const u = await requireStorePermission("products");
    if (!u.storeId) return noStore;
    const r = await savePolicies(u.storeId, input);
    revalidatePath("/store/branches");
    return r;
  });
}

export async function saveWidgetAction(input: unknown): Promise<V3Result> {
  return guard(async () => {
    const u = await requireStoreManager();
    if (!u.storeId) return noStore;
    const r = await saveWidget(u.storeId, input);
    revalidatePath("/store/widget");
    return r;
  });
}
