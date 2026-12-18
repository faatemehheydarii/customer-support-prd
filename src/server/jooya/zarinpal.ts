import "server-only";

/**
 * Zarinpal SANDBOX only (Ava, Dec 17): shows the real gateway flow end to end with no real money. The merchant id
 * comes from Liara (ZARINPAL_MERCHANT_ID); it is never in code or chat. There is deliberately no production switch.
 */
const API = "https://sandbox.zarinpal.com/pg/v4/payment";
export const START = "https://sandbox.zarinpal.com/pg/StartPay/";
export const payReady = () => !!process.env.ZARINPAL_MERCHANT_ID;

export async function payRequest(amountToman: number, description: string, callback: string) {
  const r = await fetch(`${API}/request.json`, {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, amount: Math.round(amountToman), currency: "IRT", description, callback_url: callback }),
    signal: AbortSignal.timeout(12000),
  });
  const j = (await r.json().catch(() => null)) as { data?: { code?: number; authority?: string } } | null;
  if (j?.data?.code !== 100 || !j.data.authority) throw new Error("zarinpal request failed");
  return j.data.authority;
}

export async function payVerify(authority: string, amountToman: number) {
  const r = await fetch(`${API}/verify.json`, {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ merchant_id: process.env.ZARINPAL_MERCHANT_ID, amount: Math.round(amountToman), currency: "IRT", authority }),
    signal: AbortSignal.timeout(12000),
  });
  const j = (await r.json().catch(() => null)) as { data?: { code?: number; ref_id?: number } } | null;
  const code = j?.data?.code;
  return code === 100 || code === 101 ? { ok: true as const, ref: String(j!.data!.ref_id ?? "") } : { ok: false as const };
}

export function siteOrigin(req: Request) {
  const env = process.env.BETTER_AUTH_URL?.replace(/\/$/, "");
  if (env) return env;
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  return host ? `${h.get("x-forwarded-proto") ?? "https"}://${host}` : new URL(req.url).origin;
}
