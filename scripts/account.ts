// Creates or updates a staff account (ENV-33, DEC-317). Never prints the password.
// npm run account -- create --username ali --first علی --last رضایی --admin
// npm run account -- create --username manager --first … --last … --store manager
// Password is read from the ACCOUNT_PASSWORD env var (min 8 chars).
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

function arg(name: string) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

async function main() {
  const [cmd] = process.argv.slice(2);
  const usernameArg = arg("username");
  if (cmd !== "create" || !usernameArg) throw new Error("usage: create --username <u> --first <f> --last <l> [--admin] [--store manager|staff]");
  const password = process.env.ACCOUNT_PASSWORD;
  if (!password || password.length < 8) throw new Error("set ACCOUNT_PASSWORD (min 8 chars)");
  const username = usernameArg.toLowerCase();
  const firstName = arg("first") ?? "";
  const lastName = arg("last") ?? "";
  const store = arg("store") as "manager" | "staff" | undefined;
  const isSupportAdmin = process.argv.includes("--admin");

  const hash = await hashPassword(password);
  const existing = await db.user.findUnique({ where: { username } });
  const data = { name: `${firstName} ${lastName}`.trim() || username, firstName, lastName, isSupportAdmin, storeRole: store ?? null, isActive: true };
  if (existing) {
    await db.user.update({ where: { id: existing.id }, data });
    await db.account.updateMany({ where: { userId: existing.id, providerId: "credential" }, data: { password: hash } });
  } else {
    const id = randomUUID();
    await db.user.create({
      data: { id, email: `${username}@staff.invalid`, username, displayUsername: username, ...data,
        accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: hash } } },
    });
  }
  await db.setupLog.create({ data: { action: "account", detail: `${existing ? "update" : "create"} ${username}` } });
  console.log(`${existing ? "updated" : "created"} ${username}`);
}

main().finally(() => db.$disconnect()).catch((e) => { console.error(e.message); process.exit(1); });
