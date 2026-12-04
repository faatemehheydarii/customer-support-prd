"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { UNCONFIRMED_CLOSE_REASONS } from "@/contracts/enums";
import { AccessError, requireAdmin } from "@/server/auth/guards";
import {
  closeConversation as persistClose,
  handBack as persistHandBack,
  reply as persistReply,
  takeOver as persistTakeOver,
} from "@/server/admin/conversations";
import { db } from "@/server/db/client";

export type AdminConversationActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

type PersistedConversationActionResult = { ok: true } | { ok: false; error: string };

const conversationIdSchema = z.string().trim().min(1).max(200);
const replyInputSchema = z.object({
  conversationId: conversationIdSchema,
  body: z.string().trim().min(1).max(2000),
});
const closeInputSchema = z.object({
  conversationId: conversationIdSchema,
  resolution: z.enum(["resolved", "unconfirmed"]),
  note: z.string().trim().max(500),
  reason: z.enum(["no_reply", "gave_up", "other"]).optional(),
});

async function runConversationAction(
  conversationId: string,
  actionName: string,
  failureMessage: string,
  action: (userId: string) => Promise<PersistedConversationActionResult>,
): Promise<AdminConversationActionResult> {
  try {
    const admin = await requireAdmin();
    const result = await action(admin.id);
    revalidatePath("/admin");
    revalidatePath(`/admin/conversations/${encodeURIComponent(conversationId)}`);
    return result;
  } catch (error) {
    revalidatePath("/admin");
    revalidatePath(`/admin/conversations/${encodeURIComponent(conversationId)}`);
    if (error instanceof AccessError) {
      return {
        ok: false,
        error: error.status === 401 ? "نشست شما پایان یافته است. دوباره وارد شوید." : "دسترسی ندارید.",
      };
    }
    console.error(`[admin.conversation] ${actionName} failed`, error instanceof Error ? error.name : "unknown");
    return { ok: false, error: failureMessage };
  }
}

export async function takeOverAdminConversation(input: string): Promise<AdminConversationActionResult> {
  const parsed = conversationIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "شناسهٔ مکالمه معتبر نیست." };

  const result = await runConversationAction(
    parsed.data,
    "takeover",
    "تحویل انجام نشد. دوباره امتحان کنید.",
    (userId) => persistTakeOver(parsed.data, userId),
  );
  return result.ok ? { ok: true, message: "این گفت‌وگو حالا با شماست." } : result;
}

export async function replyToConversation(
  conversationId: string,
  body: string,
): Promise<AdminConversationActionResult> {
  const parsed = replyInputSchema.safeParse({ conversationId, body });
  if (!parsed.success) {
    return { ok: false, error: "متن پاسخ باید بین ۱ تا ۲۰۰۰ نویسه باشد." };
  }

  const result = await runConversationAction(
    parsed.data.conversationId,
    "reply",
    "ارسال نشد. دوباره بفرستید.",
    (userId) => persistReply(parsed.data.conversationId, userId, parsed.data.body),
  );
  if (!result.ok && result.error === "فقط مسئول همین مکالمه می‌تواند پاسخ بدهد.") {
    return { ok: false, error: "این گفت‌وگو دیگر با شما نیست؛ پیامتان ارسال نشد." };
  }
  return result;
}

export async function closeAdminConversation(input: {
  conversationId: string;
  resolution: "resolved" | "unconfirmed";
  note: string;
  reason?: "no_reply" | "gave_up" | "other";
}): Promise<AdminConversationActionResult> {
  const parsed = closeInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "اطلاعات بستن مکالمه معتبر نیست." };
  if (parsed.data.resolution === "resolved" && !parsed.data.note) {
    return { ok: false, error: "یادداشت نتیجه الزامی است." };
  }
  if (parsed.data.resolution === "unconfirmed" && !parsed.data.reason) {
    return { ok: false, error: "دلیل بستن را انتخاب کنید." };
  }
  if (parsed.data.resolution === "unconfirmed" && parsed.data.reason === "other" && !parsed.data.note) {
    return { ok: false, error: "برای دلیل «دیگر» یادداشت الزامی است." };
  }

  let note = parsed.data.note;
  if (parsed.data.resolution === "unconfirmed") {
    const reason = parsed.data.reason;
    if (!reason) return { ok: false, error: "دلیل بستن را انتخاب کنید." };
    note = `${UNCONFIRMED_CLOSE_REASONS[reason]}${parsed.data.note ? `: ${parsed.data.note}` : ""}`;
  }

  return runConversationAction(
    parsed.data.conversationId,
    "close",
    "بستن مکالمه انجام نشد. دوباره تلاش کنید.",
    async (userId) => {
      const latestReferral = await db.referral.findFirst({
        where: { conversationId: parsed.data.conversationId },
        orderBy: { createdAt: "desc" },
        select: { reason: true },
      });
      if (latestReferral?.reason === "reopened") {
        return { ok: false, error: "بستن مکالمهٔ بازگشایی‌شده نیاز به ثبت برچسب نتیجه دارد." };
      }
      return persistClose(
        parsed.data.conversationId,
        userId,
        parsed.data.resolution === "resolved",
        note,
      );
    },
  );
}

export async function handBackToAssistant(input: string): Promise<AdminConversationActionResult> {
  const parsed = conversationIdSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "شناسهٔ مکالمه معتبر نیست." };

  return runConversationAction(
    parsed.data,
    "hand-back",
    "واگذاری انجام نشد. دوباره تلاش کنید.",
    async (userId) => {
      const settings = await db.storeSettings.findUnique({
        where: { id: 1 },
        select: { assistantPaused: true },
      });
      if (settings?.assistantPaused) {
        return { ok: false, error: "پاسخ خودکار متوقف است؛ نمی‌توان گفت‌وگو را به دستیار سپرد." };
      }
      return persistHandBack(parsed.data, userId);
    },
  );
}
