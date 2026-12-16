import { NextResponse } from "next/server";
import { DEMO_COOKIE, demoToken } from "@/lib/demo-pass";

export const dynamic = "force-dynamic";

// POST /api/demo-pass (form: pass, next) : the right passcode sets a 30-day cookie, then back to the page.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const pass = String(form?.get("pass") ?? "");
  const nextRaw = String(form?.get("next") ?? "/present");
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/present";
  // Relative Location: behind Liara, req.url carries the container's own address, not khaneh-ara.ir (Dec 15).
  const go = (to: string) => new NextResponse(null, { status: 303, headers: { Location: to } });
  const want = process.env.DEMO_PASS;
  await new Promise((r) => setTimeout(r, 400)); // slows guessing a little
  if (!want || pass !== want) return go(`/enter?next=${encodeURIComponent(next)}&wrong=1`);
  const res = go(next);
  res.cookies.set(DEMO_COOKIE, await demoToken(want), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
