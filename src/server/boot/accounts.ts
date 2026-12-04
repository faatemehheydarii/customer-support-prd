// Creates staff accounts from env on boot, only if the username does not exist yet (ENV-33, DEC-317).
// Never updates an existing account and never logs a password. The owner sets these in the Liara panel
// and removes the *_PASSWORD vars after the first successful start.
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { PrismaClient } from "@/generated/prisma/client";

type Seat = { prefix: string; isSupportAdmin: boolean; storeRole: "manager" | null; label: string };
const seats: Seat[] = [
  { prefix: "BOOTSTRAP_ADMIN", isSupportAdmin: true, storeRole: null, label: "مدیر پشتیبانی" },
  { prefix: "BOOTSTRAP_MANAGER", isSupportAdmin: false, storeRole: "manager", label: "مدیر فروشگاه" },
];

export async function bootstrapAccounts(db: PrismaClient, log: (m: string) => void = console.log) {
  for (const s of seats) {
    const username = process.env[`${s.prefix}_USERNAME`]?.trim().toLowerCase();
    const password = process.env[`${s.prefix}_PASSWORD`];
    if (!username || !password) continue;
    if (password.length < 8) { log(`${s.prefix}: password shorter than 8 — skipped`); continue; }
    if (await db.user.findUnique({ where: { username } })) continue;
    const id = randomUUID();
    await db.user.create({
      data: {
        id, email: `${username}@staff.invalid`, username, displayUsername: username, name: s.label,
        firstName: s.label, lastName: "", isSupportAdmin: s.isSupportAdmin, storeRole: s.storeRole, isActive: true,
        accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(password) } },
      },
    });
    await db.setupLog.create({ data: { action: "account", detail: `boot create ${username}` } });
    log(`created account ${username}`);
  }
}
