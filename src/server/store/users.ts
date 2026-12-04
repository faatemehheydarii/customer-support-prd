import "server-only";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";

// SCR-25 / SCR-27 (DEC-316, DEC-317, ENV-33). Manager only: requireStoreManager().
// Staff accounts get a temporary password and must change it at first sign-in (ENV-34a).

export type PermissionInput = Partial<Record<"inventory" | "products" | "knowledge" | "settings", "edit" | "view">>;

export const CATEGORIES = ["inventory", "products", "knowledge", "settings"] as const;
export type Category = (typeof CATEGORIES)[number];

export async function listStaff() {
  const users = await db.user.findMany({ where: { storeRole: { not: null } }, include: { permissions: true }, orderBy: { createdAt: "asc" } });
  const names = new Map(users.map((u) => [u.id, u.name]));
  const changerIds = users.flatMap((u) => u.permissions.map((p) => p.changedBy)).filter((x): x is string => !!x && !names.has(x));
  if (changerIds.length) for (const u of await db.user.findMany({ where: { id: { in: changerIds } }, select: { id: true, name: true } })) names.set(u.id, u.name);
  return users.map((u) => ({
    id: u.id,
    username: u.username,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.storeRole,
    isSupportAdmin: u.isSupportAdmin,
    isActive: u.isActive,
    mustChangePassword: u.mustChangePassword,
    permissions: Object.fromEntries(u.permissions.map((p) => [p.category, p.level])) as PermissionInput,
    permissionChanges: Object.fromEntries(
      u.permissions.map((p) => [p.category, { by: (p.changedBy && names.get(p.changedBy)) || "—", at: p.changedAt.toISOString() }]),
    ) as Partial<Record<Category, { by: string; at: string }>>,
  }));
}

export async function staffDetail(userId: string) {
  return (await listStaff()).find((u) => u.id === userId && u.role === "staff") ?? null;
}

/** One permission switch in the SCR-25 table: grant «edit» (after W3) or revoke to «view». */
export async function setStaffPermission(managerId: string, userId: string, category: Category, level: "edit" | "view") {
  const u = await db.user.findUnique({ where: { id: userId } });
  if (!u || u.storeRole !== "staff") return { ok: false as const, error: "این حساب کارمند فروشگاه نیست." };
  await db.storePermission.upsert({
    where: { userId_category: { userId, category } },
    create: { userId, category, level, changedBy: managerId },
    update: { level, changedBy: managerId, changedAt: new Date() },
  });
  await logEvent("EV-25", { actorType: "store", payload: { userId, category, level } });
  return { ok: true as const };
}

const USERNAME = /^[a-z0-9._-]{3,30}$/;

export async function createStaff(managerId: string, input: { username: string; firstName: string; lastName: string; tempPassword: string; permissions: PermissionInput }) {
  const username = input.username.trim().toLowerCase();
  if (!USERNAME.test(username)) return { ok: false as const, error: "نام کاربری ۳ تا ۳۰ نویسه انگلیسی کوچک، عدد، نقطه یا خط تیره باشد." };
  if (!input.firstName.trim() || !input.lastName.trim()) return { ok: false as const, error: "نام و نام خانوادگی را بنویسید." };
  if (input.tempPassword.length < 8) return { ok: false as const, error: "رمز موقت دست‌کم ۸ نویسه باشد." };
  if (await db.user.findUnique({ where: { username } })) return { ok: false as const, error: "این نام کاربری قبلاً ثبت شده است." };
  const id = randomUUID();
  await db.user.create({
    data: {
      id, email: `${username}@staff.invalid`, username, displayUsername: username, name: `${input.firstName} ${input.lastName}`.trim(),
      firstName: input.firstName.trim(), lastName: input.lastName.trim(), storeRole: "staff", isActive: true, mustChangePassword: true,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(input.tempPassword) } },
      permissions: { create: Object.entries(input.permissions).map(([category, level]) => ({ category: category as "inventory", level: level!, changedBy: managerId })) },
    },
  });
  await logEvent("EV-27", { actorType: "store", payload: { kind: "add_staff", userId: id } });
  return { ok: true as const, userId: id };
}

export async function updateStaff(managerId: string, userId: string, input: { firstName: string; lastName: string; permissions: PermissionInput }) {
  const u = await db.user.findUnique({ where: { id: userId } });
  if (!u || u.storeRole !== "staff") return { ok: false as const, error: "این حساب کارمند فروشگاه نیست." };
  if (!input.firstName.trim() || !input.lastName.trim()) return { ok: false as const, error: "نام و نام خانوادگی را بنویسید." };
  const current = await db.storePermission.findMany({ where: { userId } });
  const changed = Object.entries(input.permissions).filter(([c, level]) => (current.find((p) => p.category === c)?.level ?? "view") !== level);
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { firstName: input.firstName.trim(), lastName: input.lastName.trim(), name: `${input.firstName} ${input.lastName}`.trim() } }),
    // Only the switches that changed get a new «آخرین تغییر» (AC-05-04-7).
    ...changed.map(([category, level]) =>
      db.storePermission.upsert({
        where: { userId_category: { userId, category: category as Category } },
        create: { userId, category: category as Category, level: level!, changedBy: managerId },
        update: { level: level!, changedBy: managerId, changedAt: new Date() },
      }),
    ),
  ]);
  await logEvent("EV-25", { actorType: "store", payload: { userId, permissions: input.permissions } });
  await logEvent("EV-27", { actorType: "store", payload: { kind: "edit", userId } });
  return { ok: true as const };
}

/** Deactivate (signs the person out at the next action — ENV-40f) or reactivate. No delete. */
export async function setStaffActive(managerId: string, userId: string, active: boolean) {
  const r = await db.user.updateMany({ where: { id: userId, storeRole: "staff" }, data: { isActive: active } });
  if (!r.count) return { ok: false as const, error: "این حساب کارمند فروشگاه نیست." };
  if (!active) await db.session.deleteMany({ where: { userId } });
  await logEvent("EV-27", { actorType: "store", payload: { kind: active ? "activate" : "deactivate", userId, by: managerId } });
  return { ok: true as const };
}

/** New temporary password; the person must change it at the next sign-in. */
export async function resetStaffPassword(managerId: string, userId: string, tempPassword: string) {
  if (tempPassword.length < 8) return { ok: false as const, error: "رمز موقت دست‌کم ۸ نویسه باشد." };
  const u = await db.user.findUnique({ where: { id: userId } });
  if (!u || u.storeRole !== "staff") return { ok: false as const, error: "این حساب کارمند فروشگاه نیست." };
  await db.account.updateMany({ where: { userId, providerId: "credential" }, data: { password: await hashPassword(tempPassword) } });
  await db.user.update({ where: { id: userId }, data: { mustChangePassword: true } });
  await db.session.deleteMany({ where: { userId } });
  await logEvent("EV-27", { actorType: "store", payload: { kind: "temp_password", userId, by: managerId } });
  return { ok: true as const };
}

/** Store user changes their own password (ENV-34a); clears the temporary-password flag. */
export async function clearMustChangePassword(userId: string) {
  await db.user.update({ where: { id: userId }, data: { mustChangePassword: false } });
}
