import { NextResponse } from "next/server";
import { probe } from "@/server/jooya/services";

export const dynamic = "force-dynamic";

// GET /api/jooya/probe?s=snappfood|jabama&q=… : the shape of a service's answer (keys and types only), for debugging.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") ?? "").slice(0, 100);
  return NextResponse.json(await probe(u.searchParams.get("s") ?? "", q).catch((e) => ({ error: String(e) })));
}
