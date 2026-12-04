"use server";

import { revalidatePath } from "next/cache";
import { AccessError, requireStoreManager } from "@/server/auth/guards";
import { CATEGORIES, createStaff, resetStaffPassword, setStaffActive, setStaffPermission, updateStaff, type Category, type PermissionInput } from "@/server/store/users";

// SCR-25 / SCR-27: manager only (DEC-316, DEC-317).
export type StaffResult = { ok: true } | { ok: false; error: string };

async function manager() {
  try {
    return { user: await requireStoreManager() };
  } catch (e) {
    if (e instanceof AccessError) return { error: e.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "این بخش فقط برای مدیر فروشگاه است." };
    throw e;
  }
}

function cleanPermissions(input: unknown): PermissionInput {
  const out: PermissionInput = {};
  const obj = (input ?? {}) as Record<string, unknown>;
  for (const c of CATEGORIES) out[c] = obj[c] === "edit" ? "edit" : "view";
  return out;
}

type StaffForm = { firstName: string; lastName: string; username: string; tempPassword: string; isActive: boolean; permissions: PermissionInput };

export async function saveStaffAction(userId: string | null, input: StaffForm): Promise<StaffResult> {
  const m = await manager();
  if (!m.user) return { ok: false, error: m.error! };
  const firstName = String(input?.firstName ?? "");
  const lastName = String(input?.lastName ?? "");
  const tempPassword = String(input?.tempPassword ?? "");
  const permissions = cleanPermissions(input?.permissions);

  if (!userId) {
    const r = await createStaff(m.user.id, { username: String(input?.username ?? ""), firstName, lastName, tempPassword, permissions });
    if (!r.ok) return r;
    if (input.isActive === false) await setStaffActive(m.user.id, r.userId, false);
  } else {
    const r = await updateStaff(m.user.id, userId, { firstName, lastName, permissions });
    if (!r.ok) return r;
    if (tempPassword) {
      const p = await resetStaffPassword(m.user.id, userId, tempPassword);
      if (!p.ok) return p;
    }
    if (typeof input.isActive === "boolean") {
      const a = await setStaffActive(m.user.id, userId, input.isActive);
      if (!a.ok) return a;
    }
  }
  revalidatePath("/store/users");
  return { ok: true };
}

export async function setPermissionAction(userId: string, category: Category, level: "edit" | "view"): Promise<StaffResult> {
  const m = await manager();
  if (!m.user) return { ok: false, error: m.error! };
  if (!CATEGORIES.includes(category) || (level !== "edit" && level !== "view")) return { ok: false, error: "مقدار نامعتبر است." };
  const r = await setStaffPermission(m.user.id, userId, category, level);
  if (r.ok) revalidatePath("/store/users");
  return r;
}
