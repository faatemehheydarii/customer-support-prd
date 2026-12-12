import { shopActionSchema } from "@/contracts/chat";
import { browserToken } from "@/server/chat/token";
import { runShopAction } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";

// Card buttons and needs edits (US-08-01, 03, 04, 05) and store-link clicks (FR-25).
export async function POST(req: Request) {
  const parsed = shopActionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const c = await channelOr404(parsed.data.widget);
  if ("error" in c) return c.error;
  const token = await browserToken(true);
  return viewAfter(await runShopAction(token!.id, parsed.data, c.channel), c.channel);
}
