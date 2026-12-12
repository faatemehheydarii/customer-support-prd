import { browserToken } from "@/server/chat/token";
import { requestHuman } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";

export async function POST(req: Request) {
  const c = await channelOr404(new URL(req.url).searchParams.get("widget"));
  if ("error" in c) return c.error;
  const token = await browserToken(true);
  return viewAfter(await requestHuman(token!.id, c.channel), c.channel);
}
