import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET /api/map-key : the Neshan *web map* key. A map key is used in the visitor's browser by design (Neshan limits it
// to our domain in its panel), so it is not a secret; it is read at request time so adding it in Liara needs no rebuild.
export async function GET() {
  return NextResponse.json({ key: process.env.NESHAN_MAP_KEY || null }, { headers: { "Cache-Control": "public, max-age=300" } });
}
