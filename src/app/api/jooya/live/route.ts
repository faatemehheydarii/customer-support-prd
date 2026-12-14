import { NextResponse } from "next/server";
import { liveSearch } from "@/server/jooya/live";

export const dynamic = "force-dynamic";

// GET /api/jooya/live?q=… : read-only product search on Digikala and Torob, for Jooya's live mode.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim().slice(0, 120) ?? "";
  if (q.length < 2) return NextResponse.json({ error: "short" }, { status: 400 });
  return NextResponse.json(await liveSearch(q));
}
