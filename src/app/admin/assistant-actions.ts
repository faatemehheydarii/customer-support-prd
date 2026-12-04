"use server";
import { revalidatePath } from "next/cache";
import { AccessError, requireAdmin } from "@/server/auth/guards";
import { setAssistantPaused } from "@/server/admin/conversations";

// US-07-05: only a support admin pauses or resumes the assistant (DEC-44).
export async function setAssistantPausedAction(paused: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const admin = await requireAdmin();
    await setAssistantPaused(paused, admin.id);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, error: "دسترسی رد شد" };
    return { ok: false, error: "انجام نشد. دوباره تلاش کنید." };
  }
}
