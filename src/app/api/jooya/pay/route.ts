import { NextResponse } from "next/server";
import { z } from "zod";
import { START, payReady, payRequest, siteOrigin } from "@/server/jooya/zarinpal";

export const dynamic = "force-dynamic";
const body = z.object({ amount: z.number().int().min(1_000).max(500_000_000), title: z.string().max(120) });

// POST /api/jooya/pay : start a SANDBOX payment and return the gateway address. No real money moves.
export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  if (!payReady()) return NextResponse.json({ error: "not configured" }, { status: 503 });
  try {
    const back = `${siteOrigin(req)}/api/jooya/pay/callback?amount=${p.data.amount}`;
    const authority = await payRequest(p.data.amount, `جویا (آزمایشی): ${p.data.title}`, back);
    return NextResponse.json({ url: `${START}${authority}` });
  } catch {
    return NextResponse.json({ error: "gateway" }, { status: 502 });
  }
}
