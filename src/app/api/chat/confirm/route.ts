import { z } from "zod";
import { browserToken } from "@/server/chat/token";
import { confirmResolved } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";

const schema = z.object({ yes: z.boolean() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const token = await browserToken(true);
  return viewAfter(await confirmResolved(token!.id, parsed.data.yes));
}
