import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/server/db/client";
import { browserToken } from "@/server/chat/token";

export const dynamic = "force-dynamic";

// POST /api/chat/fresh : «گفت‌وگوی تازه». Closes this browser's open support requests (nobody is left waiting
// on them), then forgets the browser id so the next message starts a new conversation.
export async function POST() {
  const token = await browserToken(false);
  if (token) {
    const convs = await db.conversation.findMany({ where: { browserTokenId: token.id }, select: { id: true } });
    const ids = convs.map((c) => c.id);
    if (ids.length) {
      await db.referral.updateMany({ where: { conversationId: { in: ids }, status: "open" }, data: { status: "closed_unconfirmed", outcomeBasis: "unconfirmed", closeReason: "other", outcomeNote: "مشتری گفت‌وگوی تازه شروع کرد", closedBy: "customer", closedAt: new Date() } });
      await db.conversation.updateMany({ where: { id: { in: ids }, state: { in: ["S2", "S3"] } }, data: { state: "S6", waitType: null, lastStateChangeAt: new Date() } });
    }
  }
  (await cookies()).delete("cs_bt");
  return NextResponse.json({ ok: true });
}
