import { sendMessageSchema } from "@/contracts/chat";
import { browserToken } from "@/server/chat/token";
import { receiveCustomerMessage } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";

export async function POST(req: Request) {
  const parsed = sendMessageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const c = await channelOr404(parsed.data.widget);
  if ("error" in c) return c.error;
  const token = await browserToken(true);
  return viewAfter(await receiveCustomerMessage(token!.id, parsed.data.id, parsed.data.body, c.channel), c.channel);
}
