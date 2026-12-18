import { NextResponse } from "next/server";
import { payVerify, siteOrigin } from "@/server/jooya/zarinpal";

export const dynamic = "force-dynamic";

// GET /api/jooya/pay/callback : Zarinpal sends the person back here; verify, then return to the app with the result.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const authority = u.searchParams.get("Authority") ?? "";
  const amount = Number(u.searchParams.get("amount") ?? 0);
  const back = (q: string) => NextResponse.redirect(`${siteOrigin(req)}/jooya/app?${q}`);
  if (u.searchParams.get("Status") !== "OK" || !authority || !amount) return back("paid=0");
  const v = await payVerify(authority, amount).catch(() => ({ ok: false as const }));
  return v.ok ? back(`paid=1&ref=${encodeURIComponent(v.ref)}&amount=${amount}`) : back("paid=0");
}
