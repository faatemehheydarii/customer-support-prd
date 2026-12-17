import { NextResponse } from "next/server";
import { z } from "zod";
import { agent } from "@/server/jooya/agent";

export const dynamic = "force-dynamic";

const body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000), image: z.string().max(1_500_000).startsWith("data:image/").optional() })).min(1).max(30),
  area: z.object({ name: z.string().max(60), lat: z.number().min(24).max(40.5), lng: z.number().min(43).max(64) }),
  // The person's own choices, kept on their device and sent with each question.
  prefs: z.object({ priority: z.enum(["price", "quality"]).optional(), shoeSize: z.number().int().min(20).max(50).optional(), clothSize: z.number().int().min(30).max(64).optional() }).optional(),
});

// POST /api/jooya/live : one turn of Jooya's live agent (read-only searches; nothing is stored).
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  return NextResponse.json(await agent(parsed.data.messages, parsed.data.area, parsed.data.prefs));
}
