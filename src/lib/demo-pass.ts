// Demo lock (Ava, Dec 15): /present and /jooya (pages and live API) open only with a shared passcode.
// The passcode lives only in Liara's env (DEMO_PASS). Without it, nothing is locked.
export const DEMO_COOKIE = "demo_pass";
export const DEMO_PATHS = /^\/(present|jooya)(\/|$)|^\/api\/jooya(\/|$)/;

export async function demoToken(pass: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`khaneh-ara-demo:${pass}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** True when no passcode is set, or the cookie carries the right one. */
export async function demoOpen(cookie: string | undefined) {
  const pass = process.env.DEMO_PASS;
  if (!pass) return true;
  if (!cookie) return false;
  const want = await demoToken(pass);
  if (cookie.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= cookie.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}
