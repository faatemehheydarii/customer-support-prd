import "server-only";
import { NextResponse } from "next/server";
import { browserToken } from "./token";
import { chatView } from "./view";
import { conversationFor } from "./pipeline";
import type { Channel } from "@/server/shop/data";

const json = (body: unknown) => NextResponse.json(body, { headers: { "cache-control": "no-store" } });

export async function currentView(channel: Channel) {
  const token = await browserToken(false);
  const conv = token ? await conversationFor(token.id, channel, false) : null;
  return json(await chatView(conv?.id ?? null, channel));
}

export async function viewAfter(conversationId: string | null, channel: Channel) {
  return json(await chatView(conversationId, channel));
}
