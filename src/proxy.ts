import { NextResponse, type NextRequest } from "next/server";
import { canEnter, panelOf } from "@/lib/panels";
import { DEMO_COOKIE, DEMO_PATHS, demoOpen } from "@/lib/demo-pass";

// Panel gate (ENV-40a/b). Reads the session through Better Auth's own endpoint, so the user's
// roles and active flag come fresh from the database. Pages only; API routes check with guards.ts.
// v2 store pages (clothing catalog, inventory, knowledge, settings, report) are not part of v3 (UX-02).
const V2_STORE_PAGES = /^\/store\/(products|attributes|inventory|knowledge|settings|report)(\/|$)/;

export async function proxy(req: NextRequest) {
  if (DEMO_PATHS.test(req.nextUrl.pathname)) {
    if (await demoOpen(req.cookies.get(DEMO_COOKIE)?.value)) return NextResponse.next();
    if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "locked" }, { status: 401 });
    return NextResponse.redirect(new URL(`/enter?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`, req.nextUrl.origin));
  }
  if (V2_STORE_PAGES.test(req.nextUrl.pathname)) return NextResponse.redirect(new URL("/store", req.nextUrl.origin));
  const panel = panelOf(req.nextUrl.pathname);
  if (!panel) return NextResponse.next();

  // Ask this same server process directly. The public address may not be reachable from inside
  // the container (Liara), which made every signed-in user look signed out.
  const self = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
  const res = await fetch(new URL("/api/auth/get-session", self), {
    headers: { cookie: req.headers.get("cookie") ?? "", "x-forwarded-proto": req.nextUrl.protocol.replace(":", "") },
    cache: "no-store",
  }).catch(() => null);
  const data = res?.ok ? await res.json().catch(() => null) : null;
  const user = data?.user;

  if (!user || user.isActive === false) {
    const url = new URL(`/login/${panel}`, req.nextUrl.origin);
    url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  // Temporary password: change it before anything else (ENV-34a). The page is /store/change-password.
  if (user.mustChangePassword && req.nextUrl.pathname !== "/store/change-password") {
    return NextResponse.redirect(new URL(`/store/change-password?next=${encodeURIComponent(req.nextUrl.pathname)}`, req.nextUrl.origin));
  }
  if (!canEnter(panel, user)) {
    return NextResponse.redirect(new URL(`/denied?panel=${panel}`, req.nextUrl.origin));
  }
  return NextResponse.next();
}

// The admin panel guards itself on the server (src/app/admin/access.ts, Codex); this gate covers the store panel.
export const config = { matcher: ["/store", "/store/:path*", "/present", "/present/:path*", "/jooya", "/jooya/:path*", "/api/jooya/:path*"] };
