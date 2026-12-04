"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/server/auth/auth";
import { requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db/client";

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "رمز فعلی درست نیست."),
    newPassword: z.string().min(8, "رمز تازه دست‌کم ۸ نویسه باشد."),
    confirmPassword: z.string().min(1, "تکرار رمز با رمز تازه یکی نیست."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "تکرار رمز با رمز تازه یکی نیست.",
  });

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export type PasswordChangeResult =
  | { ok: true }
  | { ok: false; fieldErrors?: Partial<Record<PasswordField, string>>; formError?: string };

export async function changeAdminPassword(input: unknown): Promise<PasswordChangeResult> {
  const parsed = passwordChangeSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<PasswordField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "currentPassword" || field === "newPassword" || field === "confirmPassword") {
        fieldErrors[field] = issue.message;
      }
    }
    return Object.keys(fieldErrors).length > 0
      ? { ok: false, fieldErrors }
      : { ok: false, formError: "اطلاعات فرم معتبر نیست." };
  }

  const admin = await requireAdmin();
  const response = await auth.api.changePassword({
    body: {
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
      revokeOtherSessions: false,
    },
    headers: await headers(),
    asResponse: true,
  });

  if (!response.ok) {
    if (response.status === 400) {
      return { ok: false, fieldErrors: { currentPassword: "رمز فعلی درست نیست." } };
    }
    return { ok: false, formError: "تغییر رمز انجام نشد. دوباره تلاش کنید." };
  }

  await db.user.update({
    where: { id: admin.id },
    data: { mustChangePassword: false },
  });

  return { ok: true };
}
