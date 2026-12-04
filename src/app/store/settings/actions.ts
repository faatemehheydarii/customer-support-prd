"use server";

import { revalidatePath } from "next/cache";
import { AccessError, requireStorePermission } from "@/server/auth/guards";
import { updateSettings, type Capabilities, type WorkingHours } from "@/server/store/settings";

// SCR-24: one action per section; each section saves on its own (DEC-128, DEC-311, ND-14).
export type SettingsSection = "threshold" | "hours" | "responseTime" | "altContact" | "timezone" | "capabilities" | "tone";
export type SettingsResult = { ok: true; rowVersion: number } | { ok: false; error: string };

type Payload =
  | { section: "threshold"; value: number | null }
  | { section: "hours"; value: WorkingHours }
  | { section: "responseTime"; value: string | null }
  | { section: "altContact"; value: string }
  | { section: "timezone"; value: string }
  | { section: "capabilities"; value: Capabilities }
  | { section: "tone"; value: { style: "formal" | "casual"; note: string | null } };

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function saveSettingsSection(payload: Payload, expectedRowVersion: number): Promise<SettingsResult> {
  let user;
  try {
    user = await requireStorePermission("settings");
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, error: e.status === 401 ? "نشست شما به پایان رسید. دوباره وارد شوید." : "دسترسی ویرایش تنظیمات را ندارید." };
    throw e;
  }
  if (!Number.isInteger(expectedRowVersion)) return { ok: false, error: "اطلاعات نسخه معتبر نیست." };

  let patch: Parameters<typeof updateSettings>[1];
  switch (payload?.section) {
    case "threshold":
      if (payload.value === null) return { ok: false, error: "آستانه را بنویسید." };
      patch = { freshnessThresholdMinutes: payload.value };
      break;
    case "hours": {
      const v = payload.value;
      for (const key of ["1", "2", "3", "4", "5", "6", "7"] as const) {
        const r = v?.[key];
        if (r !== null && !(Array.isArray(r) && TIME.test(r[0]) && TIME.test(r[1]))) return { ok: false, error: "بازه ساعت معتبر نیست." };
      }
      patch = { workingHours: v };
      break;
    }
    case "responseTime": {
      const t = payload.value?.trim() ?? null;
      if (t !== null && (!t || t.length > 120)) return { ok: false, error: "متن کوتاه را بنویسید (حداکثر ۱۲۰ نویسه)." };
      patch = { responseTimeText: t };
      break;
    }
    case "altContact": {
      const t = payload.value?.trim();
      if (!t) return { ok: false, error: "مسیر تماس را بنویسید." };
      if (t.length > 200) return { ok: false, error: "مسیر تماس حداکثر ۲۰۰ نویسه است." };
      patch = { altContactText: t };
      break;
    }
    case "timezone":
      patch = { timezone: payload.value };
      break;
    case "capabilities": {
      const c = payload.value;
      if (typeof c?.recommend !== "boolean" || typeof c.alternatives !== "boolean" || typeof c.rescue !== "boolean") return { ok: false, error: "مقدار نامعتبر است." };
      patch = { capabilities: { recommend: c.recommend, alternatives: c.alternatives, rescue: c.rescue } };
      break;
    }
    case "tone": {
      const style = payload.value?.style;
      if (style !== "formal" && style !== "casual") return { ok: false, error: "لحن معتبر نیست." };
      const note = payload.value.note?.trim() || null;
      patch = { toneStyle: style, toneNote: note };
      break;
    }
    default:
      return { ok: false, error: "بخش تنظیمات معتبر نیست." };
  }

  const res = await updateSettings(user.id, patch, expectedRowVersion);
  if (!res.ok) return res;
  revalidatePath("/store", "layout");
  return { ok: true, rowVersion: expectedRowVersion + 1 };
}
