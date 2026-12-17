import { NextResponse } from "next/server";
import { z } from "zod";
import { baleTurn } from "@/server/bale/bot";
import { baleKey } from "@/server/boot/bale";

export const dynamic = "force-dynamic";
const update = z.object({ message: z.object({ chat: z.object({ id: z.number() }), text: z.string().max(4000).optional() }).optional() });

// POST /api/bale/webhook?k=… : Bale sends each new message here; we answer with sendMessage.
export async function POST(req: Request) {
  const token = process.env.BALE_BOT_TOKEN;
  if (!token || new URL(req.url).searchParams.get("k") !== baleKey(token)) return NextResponse.json({ ok: false }, { status: 404 });
  const u = update.safeParse(await req.json().catch(() => null));
  const m = u.success ? u.data.message : undefined;
  if (!m) return NextResponse.json({ ok: true });
  const reply = m.text ? await baleTurn(m.chat.id, m.text) : "فعلاً فقط پیام متنی را می‌خوانم. نیازتان را بنویسید.";
  await fetch(`https://tapi.bale.ai/bot${token}/sendMessage`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: m.chat.id, text: reply }), signal: AbortSignal.timeout(10000) }).catch(() => null);
  return NextResponse.json({ ok: true });
}
