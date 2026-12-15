import { NextResponse } from "next/server";
import { liveAnswer } from "@/server/jooya/live";

export const dynamic = "force-dynamic";

// GET /api/jooya/live?q=…&ctx=sell : reads the words, asks one follow-up if needed, then searches read-only
// (Digikala + Torob to buy, Divar to sell).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = u.searchParams.get("q")?.trim().slice(0, 160) ?? "";
  const ctx = u.searchParams.get("ctx");
  if (q.length < 2) return NextResponse.json({ error: "short" }, { status: 400 });
  return NextResponse.json(await liveAnswer(q, ctx === "sell" || ctx === "buy" ? ctx : null));
}
