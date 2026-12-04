import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "@/server/db/client";
import type { PermissionCategory } from "@/contracts/enums";

export class AccessError extends Error {
  constructor(public status: 401 | 403) {
    super(status === 401 ? "unauthorized" : "forbidden");
  }
}

/** Current staff user, read fresh from the database on every request (ENV-40e/f). */
export async function currentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = await db.user.findUnique({ where: { id: session.user.id }, include: { permissions: true } });
  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAdmin() {
  const user = await currentUser();
  if (!user) throw new AccessError(401);
  if (!user.isSupportAdmin) throw new AccessError(403);
  return user;
}

export async function requireStoreRole() {
  const user = await currentUser();
  if (!user) throw new AccessError(401);
  if (!user.storeRole) throw new AccessError(403);
  return user;
}

export async function requireStoreManager() {
  const user = await requireStoreRole();
  if (user.storeRole !== "manager") throw new AccessError(403);
  return user;
}

/** Manager edits everything; staff edits a category only with an «edit» permission (DEC-316). */
export async function requireStorePermission(category: PermissionCategory) {
  const user = await requireStoreRole();
  if (user.storeRole === "manager") return user;
  const p = user.permissions.find((x) => x.category === category);
  if (p?.level !== "edit") throw new AccessError(403);
  return user;
}

/** Wraps a route handler body: maps AccessError to an empty 401/403 response (ENV-40d). */
export async function withAccess<T>(fn: () => Promise<T>): Promise<T | Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AccessError) return new Response(null, { status: e.status });
    throw e;
  }
}
