"use server";

import { headers } from "next/headers";
import { auth } from "@/server/auth/auth";
import { AccessError, requireStoreRole } from "@/server/auth/guards";
import { clearMustChangePassword } from "@/server/store/users";

// W5 / ENV-34a: store user changes their own password; the temporary-password flag is cleared.
type Field = "currentPassword" | "newPassword" | "confirmPassword";
export type StorePasswordResult = { ok: true } | { ok: false; fieldErrors?: Partial<Record<Field, string>>; formError?: string };

export async function changeStorePassword(input: { currentPassword: string; newPassword: string; confirmPassword: string }): Promise<StorePasswordResult> {
  const currentPassword = String(input?.currentPassword ?? "");
  const newPassword = String(input?.newPassword ?? "");
  const confirmPassword = String(input?.confirmPassword ?? "");
  if (!currentPassword) return { ok: false, fieldErrors: { currentPassword: "رمز فعلی را بنویسید." } };
  if (newPassword.length < 8) return { ok: false, fieldErrors: { newPassword: "رمز تازه دست‌کم ۸ نویسه باشد." } };
  if (newPassword === currentPassword) return { ok: false, fieldErrors: { newPassword: "رمز تازه باید با رمز فعلی فرق داشته باشد." } };
  if (newPassword !== confirmPassword) return { ok: false, fieldErrors: { confirmPassword: "تکرار رمز با رمز تازه یکی نیست." } };

  let user;
  try {
    user = await requireStoreRole();
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, formError: "نشست شما به پایان رسید. دوباره وارد شوید." };
    throw e;
  }
  const res = await auth.api.changePassword({
    body: { currentPassword, newPassword, revokeOtherSessions: false },
    headers: await headers(),
    asResponse: true,
  });
  if (!res.ok) {
    if (res.status === 400 || res.status === 401) return { ok: false, fieldErrors: { currentPassword: "رمز فعلی درست نیست." } };
    return { ok: false, formError: "تغییر رمز انجام نشد. دوباره تلاش کنید." };
  }
  await clearMustChangePassword(user.id);
  return { ok: true };
}
