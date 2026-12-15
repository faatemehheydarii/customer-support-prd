import "server-only";
import { ACCESSORY, budget, clean, hasDetail, isSell, nounOf, toLatin } from "./words";

// Live lookups for Jooya's «زنده» mode: small TypeScript ports of three read-only iran-mcp servers (digikala-mcp,
// torob-mcp, divar-mcp; PolyForm Noncommercial, used here for a non-commercial demo). Iranian sites answer only
// Iranian IPs, so this works from the Liara server; every failure is reported, never hidden or faked.
//
// Before searching, the words are read (Ava, Dec 14: «I want to sell my fridge on Divar» returned fridge magnets):
// selling goes to Divar and first asks for the model and age; buying searches with the product noun and the budget
// only, and results whose title is not that product (magnets, stickers, covers…) are dropped.
export type LiveItem = { title: string; price: number | null; source: "دیجی‌کالا" | "ترب" | "دیوار"; url: string; image?: string; shops?: number; place?: string };
export type LiveSource = { name: string; ok: boolean; error?: string; ms: number };
export type LiveAnswer =
  | { kind: "ask"; intent: "sell" | "buy"; question: string; chips: string[] }
  | { kind: "results"; intent: "sell" | "buy"; query: string; understood: string[]; items: LiveItem[]; sources: LiveSource[]; at: string; range?: { low: number; mid: number; high: number; n: number } };

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
async function timed<T>(name: string, fn: () => Promise<T>) {
  const t = Date.now();
  try { return { name, ok: true as const, value: await fn(), ms: Date.now() - t }; }
  catch (e) { return { name, ok: false as const, error: e instanceof Error ? e.message.slice(0, 120) : "خطا", ms: Date.now() - t }; }
}

async function digikala(q: string, max: number | null): Promise<LiveItem[]> {
  const u = new URL("https://api.digikala.com/discovery/api/v2/search");
  u.searchParams.set("q", q); u.searchParams.set("page", "1");
  if (max) { u.searchParams.set("price[min]", "0"); u.searchParams.set("price[max]", String(max * 10)); }
  const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://www.digikala.com/", "x-web-client-id": "web" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = await r.json() as { data?: { widgets?: { type?: string; data?: { widgets?: { type?: string; data?: Record<string, unknown> }[] } }[] } };
  const list = body.data?.widgets?.find((w) => w.type === "vertical_product_listing")?.data?.widgets ?? [];
  return list.filter((w) => w.type === "product").slice(0, 12).map((w) => {
    const p = w.data as { id?: number; title_fa?: string; url?: { uri?: string }; images?: { main?: { url?: string[] } }; default_variant?: { price?: { selling_price?: number } } };
    const rial = p.default_variant?.price?.selling_price;
    return { title: p.title_fa ?? "", price: rial ? Math.round(rial / 10) : null, source: "دیجی‌کالا" as const, url: `https://www.digikala.com${p.url?.uri ?? `/product/dkp-${p.id}/`}`, image: p.images?.main?.url?.[0] };
  }).filter((x) => x.title);
}

async function torob(q: string, max: number | null): Promise<LiveItem[]> {
  const u = new URL("https://api.torob.com/v4/base-product/search/");
  for (const [k, v] of Object.entries({ q, query: q, size: "24", page: "0", source: "next_desktop" })) u.searchParams.set(k, v);
  if (max) u.searchParams.set("price__lt", String(max));
  const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://torob.com/" }, signal: AbortSignal.timeout(7000), cache: "no-store" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = await r.json() as { results?: { random_key?: string; name1?: string; price?: number; shop_text?: string; image_url?: string; web_client_absolute_url?: string; is_adv?: boolean }[] };
  return (body.results ?? []).filter((c) => c.random_key && !c.is_adv).slice(0, 12).map((c) => ({
    title: c.name1 ?? "", price: typeof c.price === "number" && c.price > 0 ? c.price : null, source: "ترب" as const,
    url: c.web_client_absolute_url ? `https://torob.com${c.web_client_absolute_url}` : "https://torob.com", image: c.image_url,
    shops: Number(toLatin(c.shop_text ?? "").replace(/\D/g, "")) || undefined,
  })).filter((x) => x.title);
}

/** Divar ads in Tehran (city id 1) for the words; prices in Toman from the row text. */
async function divar(q: string): Promise<LiveItem[]> {
  const r = await fetch("https://api.divar.ir/v8/postlist/w/search", {
    method: "POST",
    headers: { "User-Agent": UA, Accept: "application/json", "Content-Type": "application/json", Referer: "https://divar.ir/" },
    body: JSON.stringify({ city_ids: ["1"], search_data: { form_data: { data: {} }, query: q } }),
    signal: AbortSignal.timeout(8000), cache: "no-store",
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = await r.json() as { list_widgets?: { widget_type?: string; data?: { title?: string; token?: string; image_url?: string; middle_description_text?: string; top_description_text?: string; bottom_description_text?: string; action?: { payload?: { web_info?: { district_persian?: string } } } } }[] };
  return (body.list_widgets ?? []).filter((w) => w.widget_type === "POST_ROW" && w.data?.token).slice(0, 18).map((w) => {
    const d = w.data!;
    const txt = toLatin(`${d.middle_description_text ?? ""} ${d.top_description_text ?? ""}`);
    const m = txt.match(/([\d,]+)\s*تومان/);
    return { title: d.title ?? "", price: m ? Number(m[1].replace(/,/g, "")) || null : null, source: "دیوار" as const, url: `https://divar.ir/v/${d.token}`, image: d.image_url, place: d.action?.payload?.web_info?.district_persian };
  });
}

/** Keep results that are the product itself, not accessories that only share a word. */
function relevant(items: LiveItem[], noun: string | null, q: string) {
  const want = noun ? noun.split(" ")[0] : null;
  return items.filter((it) => (!want || it.title.includes(want)) && (ACCESSORY.test(q) || !ACCESSORY.test(it.title)));
}

export async function liveAnswer(q: string, ctx: string | null): Promise<LiveAnswer> {
  const sell = isSell(q) || ctx === "sell";
  const full = ctx === "sell" ? `${q}` : q;
  const noun = nounOf(full) ?? (ctx === "sell" ? "یخچال" : null);
  const at = new Date().toISOString();

  if (sell) {
    // Selling needs the model and age to price it; ask once before searching.
    if (ctx !== "sell" && !hasDetail(q)) {
      return { kind: "ask", intent: "sell", question: `برای قیمت‌گذاری${noun ? ` ${noun}` : ""}، برند و مدل یا حجمش رو بگید و اینکه چند سال کار کرده. اگه عکسش رو دارید هم می‌تونید بفرستید.`, chips: noun === "یخچال" || !noun ? ["ساید بای ساید اسنوا، ۵ سال کار", "یخچال فریزر ال‌جی ۲۴ فوت، ۸ ساله", "یخچال سامسونگ دو درب، ۳ سال"] : [`${noun} سامسونگ، ۴ سال کار`, `${noun} ال‌جی، ۶ ساله`] };
    }
    const words = clean(`${noun && !q.includes(noun) ? noun + " " : ""}${q}`).replace(/\d+\s*سال(ه)?|کار(کرده)?|سالم/g, " ").replace(/\s+/g, " ").trim();
    const dv = await timed("دیوار", () => divar(words));
    const items = dv.ok ? relevant(dv.value, noun, q).filter((x) => x.price) : [];
    const prices = items.map((x) => x.price!).sort((a, b) => a - b);
    const pick = (p: number) => prices[Math.min(prices.length - 1, Math.floor(p * prices.length))];
    return {
      kind: "results", intent: "sell", query: words, understood: [noun ?? "کالا", "فروش در دیوار", "تهران"], items: items.slice(0, 9), at,
      sources: [{ name: dv.name, ok: dv.ok, ms: dv.ms, ...(dv.ok ? {} : { error: dv.error }) }],
      ...(prices.length >= 3 ? { range: { low: pick(0.25), mid: pick(0.5), high: pick(0.75), n: prices.length } } : {}),
    };
  }

  if (!noun && clean(q).length < 3) {
    return { kind: "ask", intent: "buy", question: "دنبال چه وسیله‌ای هستید؟ اسمش و اگه بودجه دارید، سقفش رو بگید.", chips: ["یخچال تا ۶۰ میلیون", "لباسشویی ۸ کیلو", "سرخ‌کن تا ۸ میلیون"] };
  }
  const max = budget(q);
  const words = clean(q) || q;
  const [dk, tb] = await Promise.all([timed("دیجی‌کالا", () => digikala(words, max)), timed("ترب", () => torob(words, max))]);
  const all = [...(dk.ok ? dk.value : []), ...(tb.ok ? tb.value : [])];
  const items = relevant(all, noun, q).filter((x) => !max || !x.price || x.price <= max);
  return {
    kind: "results", intent: "buy", query: words, at,
    understood: [noun ?? words, ...(max ? [`تا ${(max / 1e6).toLocaleString("fa-IR")} میلیون`] : [])],
    items: items.slice(0, 9),
    sources: [dk, tb].map((s) => ({ name: s.name, ok: s.ok, ms: s.ms, ...(s.ok ? {} : { error: s.error }) })),
  };
}
