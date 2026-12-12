"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AccessError, requireAdmin } from "@/server/auth/guards";
import { db } from "@/server/db/client";

const reviewInput = z.object({
  conversationId: z.uuid(),
  messageId: z.uuid(),
  mark: z.enum(["correct", "incorrect", "should_handoff"]),
  correctAnswer: z.string().trim().max(2000).optional(),
  location: z.enum(["bot_list", "conversation_view"]),
});

export async function saveAssistantReview(input: unknown) {
  const parsed = reviewInput.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "اطلاعات بازبینی معتبر نیست." };
  const { conversationId, messageId, mark, correctAnswer, location } = parsed.data;
  try {
    const admin = await requireAdmin();
    if (admin.mustChangePassword) return { ok: false as const, error: "ابتدا رمز عبور را تغییر دهید." };
    const data = { mark, correctAnswer: mark === "incorrect" ? correctAnswer || null : null, location };
    for (let attempt = 0; ; attempt++) {
      try {
        const saved = await db.$transaction(async (tx) => {
          const message = await tx.message.findUnique({
            where: { id: messageId, conversationId, sender: "assistant" },
            select: { id: true, conversation: { select: { isTest: true } } },
          });
          if (!message) return false;
          const current = await tx.reviewMark.findFirst({
            where: { messageId, userId: admin.id },
            orderBy: { createdAt: "desc" },
          });
          if (current?.mark === data.mark && current.correctAnswer === data.correctAnswer && current.location === data.location) return true;
          if (current) await tx.reviewMark.update({ where: { id: current.id }, data });
          else await tx.reviewMark.create({ data: { ...data, messageId, userId: admin.id } });
          await tx.event.create({ data: {
            type: "EV-26",
            conversationId,
            actorType: "admin",
            actorUserId: admin.id,
            isTest: message.conversation.isTest,
            payload: { messageId, mark, location, hasCorrection: data.correctAnswer !== null },
          } });
          return true;
        }, { isolationLevel: "Serializable" });
        if (!saved) return { ok: false as const, error: "پاسخ دستیار پیدا نشد." };
        break;
      } catch (error) {
        if (attempt >= 2 || !(error instanceof Object) || !("code" in error) || error.code !== "P2034") throw error;
      }
    }
    revalidatePath("/admin/bot-conversations");
    revalidatePath(`/admin/conversations/${conversationId}`);
    return { ok: true as const };
  } catch (error) {
    if (error instanceof AccessError) {
      return { ok: false as const, error: error.status === 401 ? "نشست شما پایان یافته است. دوباره وارد شوید." : "دسترسی ندارید." };
    }
    return { ok: false as const, error: "بازبینی ذخیره نشد. دوباره تلاش کنید." };
  }
}
