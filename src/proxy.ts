import { NextResponse, type NextRequest } from "next/server";
import { canEnter, panelOf } from "@/lib/panels";

// Panel gate (ENV-40a/b). Reads the session through Better Auth's own endpoint, so the user's
// roles and active flag come fresh from the database. Pages only; API routes check with guards.ts.
export async function proxy(req: NextRequest) {
  const panel = panelOf(req.nextUrl.pathname);
  if (!panel) return NextResponse.next();

  const res = await fetch(new URL("/api/auth/get-session", req.nextUrl.origin), {
    headers: { cookie: req.headers.get("cookie") ?? "" },
    cache: "no-store",
  }).catch(() => null);
  const data = res?.ok ? await res.json().catch(() => null) : null;
  const user = data?.user;

  if (!user || user.isActive === false) {
    const url = new URL(`/login/${panel}`, req.nextUrl.origin);
    url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (!canEnter(panel, user)) {
    return NextResponse.redirect(new URL(`/denied?panel=${panel}`, req.nextUrl.origin));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin", "/admin/:path*", "/store", "/store/:path*"] };
