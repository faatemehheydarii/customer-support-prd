import { sendMessageSchema } from "@/contracts/chat";
import { browserToken } from "@/server/chat/token";
import { receiveCustomerMessage } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";

export async function POST(req: Request) {
  const parsed = sendMessageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const token = await browserToken(true);
  return viewAfter(await receiveCustomerMessage(token!.id, parsed.data.id, parsed.data.body));
}
