import "server-only";
import { db } from "@/server/db/client";

// EV-01 … EV-33 (PRD-04-EP06). Never message text in payload. A failed write never breaks the reply.
export async function logEvent(type: string, data: { conversationId?: string; actorType?: string; payload?: object; usage?: unknown; cost?: number | null; durationMs?: number } = {}) {
  try {
    await db.event.create({
      data: {
        type,
        conversationId: data.conversationId,
        actorType: data.actorType ?? "system",
        payload: (data.payload ?? undefined) as object | undefined,
        usage: (data.usage ?? undefined) as object | undefined,
        cost: data.cost ?? null,
        durationMs: data.durationMs,
      },
    });
  } catch {
    await db.eventWriteFailure.create({ data: { eventType: type, errorCode: "write_failed" } }).catch(() => {});
  }
}
