"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { saveKnowledge } from "@/server/store/knowledge";

type Result = { ok: true; sourceId: string; versionNo: number } | { ok: false; error: string };

const dateOnly = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "تاریخ اعتبار معتبر نیست.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }, "تاریخ اعتبار معتبر نیست.");

const knowledgeSchema = z.object({
  topic: z.string().trim().min(1, "موضوع را بنویسید."),
  question: z.string().trim().min(1, "پرسش را بنویسید."),
  body: z.string().trim().min(1, "متن پاسخ را بنویسید."),
  validUntil: dateOnly.nullable(),
});

export async function saveKnowledgeAction(
  sourceId: unknown,
  input: unknown,
  approve: unknown,
  expectedVersion: unknown,
): Promise<Result> {
  let user: Awaited<ReturnType<typeof requireStorePermission>>;
  try {
    user = await requireStorePermission("knowledge");
  } catch (error) {
    if (error instanceof AccessError) {
      return { ok: false, error: error.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی شما به این بخش تغییر کرده است." };
    }
    throw error;
  }

  if (sourceId !== null && (typeof sourceId !== "string" || !sourceId)) return { ok: false, error: "شناسهٔ دانش معتبر نیست." };
  if (typeof approve !== "boolean") return { ok: false, error: "وضعیت ذخیره معتبر نیست." };
  if (expectedVersion !== null && (typeof expectedVersion !== "number" || !Number.isInteger(expectedVersion) || expectedVersion < 1)) {
    return { ok: false, error: "نسخهٔ دانش معتبر نیست؛ صفحه را تازه‌سازی کنید." };
  }

  const parsed = knowledgeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "اطلاعات دانش معتبر نیست." };

  const validUntil = parsed.data.validUntil ? `${parsed.data.validUntil}T23:59:59+03:30` : null;
  try {
    const result = await saveKnowledge(
      sourceId,
      user.id,
      { ...parsed.data, validUntil },
      approve,
      expectedVersion,
    );
    if (!result.ok) return result;
    revalidatePath("/store/knowledge");
    revalidatePath(`/store/knowledge/${result.sourceId}`);
    return result;
  } catch (error) {
    console.error("[store.knowledge] save failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, error: "ذخیرهٔ دانش انجام نشد. دوباره تلاش کنید." };
  }
}
