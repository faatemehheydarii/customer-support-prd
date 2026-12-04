import "server-only";
import { db } from "@/server/db/client";
import { getModel } from "@/server/model";
import { isWorkingTime } from "@/domain/rules/hours";
import { T } from "@/components/chat/texts";
import { logEvent } from "./events";
import type { StoreData } from "./data";

type Reason = "customer_request" | "no_valid_answer" | "out_of_scope" | "clarify_failed" | "assistant_paused" | "reopened";

/**
 * Stable referral (US-04-01..06, DEC-260, DEC-268): referral + S3 in one transaction, two retries.
 * «درخواست ثبت شد» is written only after commit. Summary is made afterwards and never blocks it.
 */
export async function createReferral(conversationId: string, reason: Reason, origin: "customer" | "system", store: StoreData) {
  const outOfHours = !isWorkingTime(store.settings.workingHours, new Date(), store.settings.timezone);
  const fault = await db.testSwitch.findUnique({ where: { key: "referral_write_fail" } }).catch(() => null);
  let referralId: string | null = null;
  for (let attempt = 1; attempt <= 3 && !referralId; attempt++) {
    try {
      if (fault?.value === "on") throw new Error("test switch: referral_write_fail");
      referralId = await db.$transaction(async (tx) => {
        const existing = await tx.referral.findFirst({ where: { conversationId, status: "open" } });
        if (existing) return existing.id;
        const previous = await tx.referral.findFirst({ where: { conversationId }, orderBy: { createdAt: "desc" } });
        const r = await tx.referral.create({ data: { conversationId, reason, origin, outOfHours, previousReferralId: previous?.id } });
        await tx.conversation.update({
          where: { id: conversationId },
          data: { state: "S3", waitType: null, ownerType: "support_group", ownerUserId: null, hasHumanHistory: true, lastStateChangeAt: new Date(), rowVersion: { increment: 1 } },
        });
        const body = outOfHours ? T.registeredOutOfHours(store.settings.responseTimeText ?? "در ساعت کاری بعدی") : T.registered;
        await tx.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "assistant", body } });
        return r.id;
      });
    } catch {
      await logEvent("EV-10", { conversationId, payload: { reason, attempt } });
    }
  }
  if (!referralId) {
    const body = store.settings.altContactText ? T.registerFailedAlt(store.settings.altContactText) : T.registerFailed;
    await db.message.create({ data: { id: crypto.randomUUID(), conversationId, sender: "assistant", body, actions: { kind: "retry_handoff" } } });
    return false;
  }
  await logEvent("EV-09", { conversationId, payload: { referralId, reason, origin, outOfHours } });
  void summarize(referralId, conversationId);
  return true;
}

async function summarize(referralId: string, conversationId: string) {
  try {
    const msgs = await db.message.findMany({ where: { conversationId }, orderBy: { createdAt: "asc" }, take: 40 });
    const label = { customer: "مشتری", assistant: "دستیار", support: "پشتیبان", system: "سیستم" } as const;
    const transcript = msgs.map((m) => `${label[m.sender]}: ${m.body}`).join("\n");
    const r = await getModel().summarize({ transcript }, AbortSignal.timeout(8000));
    await db.referral.update({ where: { id: referralId }, data: { summary: r.value, summaryStatus: "ready", searchText: transcript.slice(0, 2000) } });
    await logEvent("EV-12", { conversationId, payload: { task: "summary" }, usage: r.usage, cost: r.cost, durationMs: r.durationMs });
  } catch {
    await db.referral.update({ where: { id: referralId }, data: { summaryStatus: "failed" } }).catch(() => {});
    await logEvent("EV-11", { conversationId, payload: { kind: "error", task: "summary" } });
  }
}
