import "server-only";
import { redirect } from "next/navigation";
import { AccessError, requireStoreManager } from "@/server/auth/guards";

/** Manager-only store pages (SCR-25, SCR-27, SCR-26): staff get «دسترسی رد شد» inside the panel (AC-05-05-5). */
export async function requireStoreManagerPage() {
  try {
    return await requireStoreManager();
  } catch (e) {
    if (e instanceof AccessError) redirect(e.status === 401 ? "/login/store" : "/store/forbidden");
    throw e;
  }
}
