"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { getSettings, updateSettings } from "@/server/store/settings";

type Result = { ok: true; rowVersion: number } | { ok: false; error: string };

const timeRange = z.tuple([
  z.string().regex(/^\d{2}:\d{2}$/, "ساعت شروع معتبر نیست."),
  z.string().regex(/^\d{2}:\d{2}$/, "ساعت پایان معتبر نیست."),
]).nullable();
const hoursSchema = z.object({
  "1": timeRange,
  "2": timeRange,
  "3": timeRange,
  "4": timeRange,
  "5": timeRange,
  "6": timeRange,
  "7": timeRange,
}).superRefine((hours, context) => {
  for (const [day, range] of Object.entries(hours)) {
    if (range && range[0] >= range[1]) {
      context.addIssue({ code: "custom", message: "ساعت پایان باید بعد از ساعت شروع باشد.", path: [day] });
    }
  }
});

const patchSchema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("threshold"),
    freshnessThresholdMinutes: z.number().int("آستانه باید عدد صحیح باشد.").min(15, "آستانه باید بین ۱۵ تا ۶۰ دقیقه باشد.").max(60, "آستانه باید بین ۱۵ تا ۶۰ دقیقه باشد."),
  }),
  z.object({ section: z.literal("hours"), workingHours: hoursSchema }),
  z.object({ section: z.literal("response"), responseTimeText: z.string().trim().min(1, "متن زمان پاسخ را بنویسید.").max(160) }),
  z.object({ section: z.literal("contact"), altContactText: z.string().trim().min(1, "مسیر تماس جایگزین را بنویسید.").max(200) }),
  z.object({ section: z.literal("capabilities"), capabilities: z.object({ recommend: z.boolean(), alternatives: z.boolean(), rescue: z.boolean() }) }),
  z.object({ section: z.literal("tone"), toneStyle: z.enum(["formal", "casual"]), toneNote: z.string().trim().max(200) }),
]);

export async function saveStoreSettingAction(input: unknown, expectedRowVersion: unknown): Promise<Result> {
  let user: Awaited<ReturnType<typeof requireStorePermission>>;
  try {
    user = await requireStorePermission("settings");
  } catch (error) {
    if (error instanceof AccessError) {
      return { ok: false, error: error.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی شما به این بخش تغییر کرده است." };
    }
    throw error;
  }

  const parsed = patchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "اطلاعات تنظیمات معتبر نیست." };
  if (typeof expectedRowVersion !== "number" || !Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) {
    return { ok: false, error: "نسخه تنظیمات معتبر نیست؛ صفحه را تازه‌سازی کنید." };
  }

  let patch: Parameters<typeof updateSettings>[1];
  const value = parsed.data;
  switch (value.section) {
    case "threshold":
      patch = { freshnessThresholdMinutes: value.freshnessThresholdMinutes };
      break;
    case "hours":
      patch = { workingHours: value.workingHours };
      break;
    case "response":
      patch = { responseTimeText: value.responseTimeText };
      break;
    case "contact":
      patch = { altContactText: value.altContactText };
      break;
    case "capabilities":
      patch = { capabilities: value.capabilities };
      break;
    case "tone":
      patch = { toneStyle: value.toneStyle, toneNote: value.toneNote || null };
      break;
  }

  try {
    const result = await updateSettings(user.id, patch, expectedRowVersion);
    if (!result.ok) return result;
    const latest = await getSettings(user.storeRole === "manager");
    revalidatePath("/store");
    revalidatePath("/store/settings");
    return { ok: true, rowVersion: latest.rowVersion };
  } catch (error) {
    console.error("[store.settings] update failed", error instanceof Error ? error.name : "unknown");
    return { ok: false, error: "ذخیره تنظیمات انجام نشد. دوباره تلاش کنید." };
  }
}
