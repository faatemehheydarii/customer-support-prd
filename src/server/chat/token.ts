import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/server/db/client";

// Anonymous browser id (ENV-21, DEC-159). Only its hash is stored.
const COOKIE = "cs_bt";
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function browserToken(create: boolean) {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (raw) {
    const found = await db.browserToken.findUnique({ where: { tokenHash: hash(raw) } });
    if (found) {
      await db.browserToken.update({ where: { id: found.id }, data: { lastSeenAt: new Date() } });
      return found;
    }
  }
  if (!create) return null;
  const token = randomBytes(32).toString("base64url");
  const row = await db.browserToken.create({ data: { tokenHash: hash(token) } });
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return row;
}
