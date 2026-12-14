import "server-only";

// Live lookups for Jooya's «زنده» mode: small TypeScript ports of two read-only iran-mcp servers (digikala-mcp,
// torob-mcp; PolyForm Noncommercial, used here for a non-commercial demo). Iranian sites answer only Iranian IPs, so
// this works from the Liara server and fails elsewhere; every failure is reported, never hidden or faked.
export type LiveItem = { title: string; price: number | null; source: "دیجی‌کالا" | "ترب"; url: string; image?: string; shops?: number };
export type LiveResult = { items: LiveItem[]; sources: { name: string; ok: boolean; error?: string; ms: number }[]; at: string };

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function timed<T>(name: string, fn: () => Promise<T>) {
  const t = Date.now();
  try { return { name, ok: true as const, value: await fn(), ms: Date.now() - t }; }
  catch (e) { return { name, ok: false as const, error: e instanceof Error ? e.message.slice(0, 120) : "خطا", ms: Date.now() - t }; }
}

async function digikala(q: string): Promise<LiveItem[]> {
  const u = new URL("https://api.digikala.com/discovery/api/v2/search");
  u.searchParams.set("q", q); u.searchParams.set("page", "1");
  const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://www.digikala.com/", "x-web-client-id": "web" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = await r.json() as { data?: { widgets?: { type?: string; data?: { widgets?: { type?: string; data?: Record<string, unknown> }[] } }[] } };
  const list = body.data?.widgets?.find((w) => w.type === "vertical_product_listing")?.data?.widgets ?? [];
  return list.filter((w) => w.type === "product").slice(0, 6).map((w) => {
    const p = w.data as { id?: number; title_fa?: string; url?: { uri?: string }; images?: { main?: { url?: string[] } }; default_variant?: { price?: { selling_price?: number } } };
    const rial = p.default_variant?.price?.selling_price;
    return { title: p.title_fa ?? "", price: rial ? Math.round(rial / 10) : null, source: "دیجی‌کالا" as const, url: `https://www.digikala.com${p.url?.uri ?? `/product/dkp-${p.id}/`}`, image: p.images?.main?.url?.[0] };
  }).filter((x) => x.title);
}

async function torob(q: string): Promise<LiveItem[]> {
  const u = new URL("https://api.torob.com/v4/base-product/search/");
  for (const [k, v] of Object.entries({ q, query: q, size: "12", page: "0", source: "next_desktop" })) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://torob.com/" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = await r.json() as { results?: { random_key?: string; name1?: string; price?: number; shop_text?: string; image_url?: string; web_client_absolute_url?: string; is_adv?: boolean }[] };
  return (body.results ?? []).filter((c) => c.random_key && !c.is_adv).slice(0, 6).map((c) => ({
    title: c.name1 ?? "", price: typeof c.price === "number" && c.price > 0 ? c.price : null, source: "ترب" as const,
    url: c.web_client_absolute_url ? `https://torob.com${c.web_client_absolute_url}` : "https://torob.com", image: c.image_url, shops: Number((c.shop_text ?? "").replace(/[^\d۰-۹]/g, "").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) || undefined,
  })).filter((x) => x.title);
}

export async function liveSearch(q: string): Promise<LiveResult> {
  const [dk, tb] = await Promise.all([timed("دیجی‌کالا", () => digikala(q)), timed("ترب", () => torob(q))]);
  const items = [...(dk.ok ? dk.value : []), ...(tb.ok ? tb.value : [])];
  return {
    items,
    sources: [dk, tb].map((s) => ({ name: s.name, ok: s.ok, ms: s.ms, ...(s.ok ? {} : { error: s.error }) })),
    at: new Date().toISOString(),
  };
}
