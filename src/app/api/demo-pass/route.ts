import { NextResponse } from "next/server";
import { DEMO_COOKIE, demoToken } from "@/lib/demo-pass";

export const dynamic = "force-dynamic";

// POST /api/demo-pass (form: pass, next) : the right passcode sets a 30-day cookie, then back to the page.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const pass = String(form?.get("pass") ?? "");
  const nextRaw = String(form?.get("next") ?? "/present");
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/present";
  const base = new URL(req.url).origin;
  const want = process.env.DEMO_PASS;
  await new Promise((r) => setTimeout(r, 400)); // slows guessing a little
  if (!want || pass !== want) return NextResponse.redirect(new URL(`/enter?next=${encodeURIComponent(next)}&wrong=1`, base), 303);
  const res = NextResponse.redirect(new URL(next, base), 303);
  res.cookies.set(DEMO_COOKIE, await demoToken(want), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
