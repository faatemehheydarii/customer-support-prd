import { NextResponse } from "next/server";
import { geocode } from "@/server/jooya/services";

export const dynamic = "force-dynamic";

// GET /api/jooya/geo?q=…&lat=…&lng=… : an address or place name on the map (read-only; nothing is stored).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") ?? "").trim().slice(0, 120);
  const lat = Number(u.searchParams.get("lat")), lng = Number(u.searchParams.get("lng"));
  if (!q) return NextResponse.json(null);
  const near = lat > 24 && lat < 40.5 && lng > 43 && lng < 64 ? { lat, lng } : undefined;
  return NextResponse.json(await geocode(q, near).catch(() => null));
}
