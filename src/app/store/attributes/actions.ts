"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { saveAttribute } from "@/server/store/catalog";

type Result = { ok: true; attributeId: string } | { ok: false; error: string };

const attributeSchema = z.object({
  name: z.string().trim().min(1, "نام ویژگی را بنویسید."),
  values: z.array(z.string().trim().min(1, "مقدار ویژگی را بررسی کنید.")).min(1, "دست‌کم یک مقدار مجاز بنویسید."),
  level: z.enum(["product", "variant"]),
  isActive: z.boolean(),
});

export async function saveAttributeAction(attributeId: unknown, input: unknown): Promise<Result> {
  let user: Awaited<ReturnType<typeof requireStorePermission>>;
  try {
    user = await requireStorePermission("products");
  } catch (error) {
    if (error instanceof AccessError) {
      return { ok: false, error: error.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی شما به این بخش تغییر کرده است." };
    }
    throw error;
  }

  if (attributeId !== null && (typeof attributeId !== "string" || !attributeId)) {
    return { ok: false, error: "شناسهٔ ویژگی معتبر نیست." };
  }
  const parsed = attributeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "اطلاعات ویژگی معتبر نیست." };

  try {
    const result = await saveAttribute(attributeId, user.id, parsed.data);
    if (result.ok) {
      revalidatePath("/store/attributes");
      revalidatePath("/store/products");
    }
    return result;
  } catch (error) {
    console.error("[store.attributes] save failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, error: "ذخیرهٔ ویژگی انجام نشد. دوباره تلاش کنید." };
  }
}
