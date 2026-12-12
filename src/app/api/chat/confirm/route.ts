import { z } from "zod";
import { browserToken } from "@/server/chat/token";
import { confirmResolved } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";

const schema = z.object({ yes: z.boolean(), widget: z.string().max(64).optional() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const c = await channelOr404(parsed.data.widget);
  if ("error" in c) return c.error;
  const token = await browserToken(true);
  return viewAfter(await confirmResolved(token!.id, parsed.data.yes, c.channel), c.channel);
}
