import "server-only";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";

// SCR-24 (US-05-04, DEC-309, DEC-310, DEC-329). Read: requireStoreRole() (staff do not see the
// subscription). Write: requireStorePermission("settings"). Each change logs old and new value.

export type Capabilities = { recommend: boolean; alternatives: boolean; rescue: boolean };
export type WorkingHours = Record<"1" | "2" | "3" | "4" | "5" | "6" | "7", [string, string] | null>;

export async function getSettings(includeSubscription: boolean) {
  const s = await db.storeSettings.findUniqueOrThrow({ where: { id: 1 } });
  return {
    storeName: s.storeName,
    timezone: s.timezone,
    freshnessThresholdMinutes: s.freshnessThresholdMinutes,
    workingHours: s.workingHours as WorkingHours,
    responseTimeText: s.responseTimeText,
    altContactText: s.altContactText,
    capabilities: s.assistantCapabilities as Capabilities,
    toneStyle: s.toneStyle,
    toneNote: s.toneNote,
    assistantPaused: s.assistantPaused,
    subscription: includeSubscription ? { plan: s.subscriptionPlan, endsAt: s.subscriptionEndsAt?.toISOString() ?? null } : undefined,
    rowVersion: s.rowVersion,
  };
}

type Patch = Partial<{
  timezone: string;
  freshnessThresholdMinutes: number | null;
  workingHours: WorkingHours;
  responseTimeText: string | null;
  altContactText: string | null;
  capabilities: Capabilities;
  toneStyle: "formal" | "casual";
  toneNote: string | null;
}>;

export async function updateSettings(userId: string, patch: Patch, expectedRowVersion: number) {
  const t = patch.freshnessThresholdMinutes;
  if (t !== undefined && t !== null && (!Number.isInteger(t) || t < 15 || t > 60)) return { ok: false as const, error: "آستانه اعتبار باید بین ۱۵ تا ۶۰ دقیقه باشد." };
  if (patch.toneNote && patch.toneNote.length > 200) return { ok: false as const, error: "یادداشت لحن حداکثر ۲۰۰ نویسه است." };
  if (patch.workingHours) {
    for (const r of Object.values(patch.workingHours)) if (r && !(r[0] < r[1])) return { ok: false as const, error: "ساعت پایان باید بعد از ساعت شروع باشد." };
  }
  const before = await db.storeSettings.findUniqueOrThrow({ where: { id: 1 } });
  if (before.rowVersion !== expectedRowVersion) return { ok: false as const, error: "ویرایش هم‌زمان: تنظیمات را کس دیگری تغییر داده است." };
  if (patch.timezone !== undefined && !TIMEZONES.includes(patch.timezone)) return { ok: false as const, error: "منطقه زمانی معتبر نیست." };
  const data = {
    ...(patch.timezone !== undefined && { timezone: patch.timezone }),
    ...(patch.freshnessThresholdMinutes !== undefined && { freshnessThresholdMinutes: patch.freshnessThresholdMinutes }),
    ...(patch.workingHours && { workingHours: patch.workingHours }),
    ...(patch.responseTimeText !== undefined && { responseTimeText: patch.responseTimeText }),
    ...(patch.altContactText !== undefined && { altContactText: patch.altContactText }),
    ...(patch.capabilities && { assistantCapabilities: patch.capabilities }),
    ...(patch.toneStyle && { toneStyle: patch.toneStyle }),
    ...(patch.toneNote !== undefined && { toneNote: patch.toneNote }),
  };
  const res = await db.storeSettings.updateMany({ where: { id: 1, rowVersion: expectedRowVersion }, data: { ...data, rowVersion: { increment: 1 } } });
  if (!res.count) return { ok: false as const, error: "ویرایش هم‌زمان: تنظیمات را کس دیگری تغییر داده است." };
  const old = before as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(data)) {
    await db.settingChange.create({ data: { settingKey: key, oldValue: JSON.stringify(old[key] ?? null), newValue: JSON.stringify(value), actorUserId: userId } });
    await logEvent("EV-24", { actorType: "store", payload: { key } });
  }
  return { ok: true as const };
}

export const TIMEZONES = ["Asia/Tehran", "Asia/Dubai", "Asia/Kabul", "Europe/Istanbul", "UTC"];

/** «آخرین تغییر» per settings key: who and when (CR-07). Keys are StoreSettings field names. */
export async function lastSettingChanges() {
  const rows = await db.settingChange.findMany({ orderBy: { changedAt: "desc" }, take: 300 });
  const latest = new Map<string, { actorUserId: string | null; changedAt: Date }>();
  for (const r of rows) if (!latest.has(r.settingKey)) latest.set(r.settingKey, r);
  const ids = [...new Set([...latest.values()].map((r) => r.actorUserId).filter((x): x is string => !!x))];
  const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
  const names = new Map(users.map((u) => [u.id, u.name]));
  return Object.fromEntries(
    [...latest].map(([key, r]) => [key, { by: (r.actorUserId && names.get(r.actorUserId)) || "—", at: r.changedAt.toISOString() }]),
  ) as Record<string, { by: string; at: string } | undefined>;
}
