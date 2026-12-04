import "server-only";
import { NextResponse } from "next/server";
import { db } from "@/server/db/client";
import { browserToken } from "./token";
import { chatView } from "./view";
import { loadStore } from "./data";

export async function currentView() {
  const token = await browserToken(false);
  const conv = token ? await db.conversation.findFirst({ where: { browserTokenId: token.id }, orderBy: { createdAt: "desc" }, select: { id: true } }) : null;
  const settings = await db.storeSettings.findUnique({ where: { id: 1 }, select: { storeName: true } });
  return NextResponse.json(await chatView(conv?.id ?? null, settings?.storeName ?? "فروشگاه نمایشی"), { headers: { "cache-control": "no-store" } });
}

export async function viewAfter(r: { conversationId: string | null; store: Awaited<ReturnType<typeof loadStore>> }) {
  return NextResponse.json(await chatView(r.conversationId, r.store.settings.storeName), { headers: { "cache-control": "no-store" } });
}
