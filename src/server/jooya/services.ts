import "server-only";
import { toLatin } from "./words";

// Read-only clients for Iranian services, ported from the iran-mcp servers (PolyForm Noncommercial; non-commercial
// demo use). They answer only Iranian IPs, so they work from the Liara server. Each throws on failure; the agent
// decides what the person sees.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const T = (ms = 8000) => AbortSignal.timeout(ms);
async function json<X>(r: Response): Promise<X> { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<X>; }

export type Item = { title: string; sub?: string; price?: number | null; priceNote?: string; source: string; url?: string; image?: string; lat?: number; lng?: number; rating?: number | null; meta?: string[] };

/* ---------- Digikala (digikala-mcp: /discovery/api/v2/search) ---------- */
export async function digikala(q: string, max: number | null): Promise<Item[]> {
  const u = new URL("https://api.digikala.com/discovery/api/v2/search");
  u.searchParams.set("q", q); u.searchParams.set("page", "1");
  if (max) { u.searchParams.set("price[min]", "0"); u.searchParams.set("price[max]", String(max * 10)); }
  const body = await json<{ data?: { widgets?: { type?: string; data?: { widgets?: { type?: string; data?: Record<string, unknown> }[] } }[] } }>(await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://www.digikala.com/", "x-web-client-id": "web" }, signal: T(), cache: "no-store" }));
  const list = body.data?.widgets?.find((w) => w.type === "vertical_product_listing")?.data?.widgets ?? [];
  return list.filter((w) => w.type === "product").slice(0, 14).map((w) => {
    const p = w.data as { id?: number; title_fa?: string; url?: { uri?: string }; images?: { main?: { url?: string[] } }; default_variant?: { price?: { selling_price?: number } } };
    const rial = p.default_variant?.price?.selling_price;
    return { title: p.title_fa ?? "", price: rial ? Math.round(rial / 10) : null, source: "دیجی‌کالا", url: `https://www.digikala.com${p.url?.uri ?? `/product/dkp-${p.id}/`}`, image: p.images?.main?.url?.[0] };
  }).filter((x) => x.title);
}

/* ---------- Torob (torob-mcp: /v4/base-product/search/) ---------- */
export async function torob(q: string, max: number | null): Promise<Item[]> {
  const u = new URL("https://api.torob.com/v4/base-product/search/");
  for (const [k, v] of Object.entries({ q, query: q, size: "24", page: "0", source: "next_desktop" })) u.searchParams.set(k, v);
  if (max) u.searchParams.set("price__lt", String(max));
  const body = await json<{ results?: { random_key?: string; name1?: string; price?: number; shop_text?: string; image_url?: string; web_client_absolute_url?: string; is_adv?: boolean }[] }>(await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://torob.com/" }, signal: T(), cache: "no-store" }));
  return (body.results ?? []).filter((c) => c.random_key && !c.is_adv).slice(0, 14).map((c) => ({
    title: c.name1 ?? "", price: typeof c.price === "number" && c.price > 0 ? c.price : null, source: "ترب", sub: c.shop_text ?? undefined,
    url: c.web_client_absolute_url ? `https://torob.com${c.web_client_absolute_url}` : "https://torob.com", image: c.image_url,
  })).filter((x) => x.title);
}

/* ---------- Divar (divar-mcp: /v8/postlist/w/search, Tehran = 1) ---------- */
export async function divar(q: string): Promise<Item[]> {
  const body = await json<{ list_widgets?: { widget_type?: string; data?: { title?: string; token?: string; image_url?: string; middle_description_text?: string; top_description_text?: string; bottom_description_text?: string; action?: { payload?: { web_info?: { district_persian?: string } } } } }[] }>(await fetch("https://api.divar.ir/v8/postlist/w/search", {
    method: "POST", headers: { "User-Agent": UA, Accept: "application/json", "Content-Type": "application/json", Referer: "https://divar.ir/" },
    body: JSON.stringify({ city_ids: ["1"], search_data: { form_data: { data: {} }, query: q } }), signal: T(), cache: "no-store",
  }));
  return (body.list_widgets ?? []).filter((w) => w.widget_type === "POST_ROW" && w.data?.token).slice(0, 24).map((w) => {
    const d = w.data!;
    const m = toLatin(`${d.middle_description_text ?? ""} ${d.top_description_text ?? ""}`).match(/([\d,]+)\s*تومان/);
    return { title: d.title ?? "", price: m ? Number(m[1].replace(/,/g, "")) || null : null, source: "دیوار", url: `https://divar.ir/v/${d.token}`, image: d.image_url, sub: d.action?.payload?.web_info?.district_persian };
  });
}

/* ---------- Balad (balad-mcp: search.raah.ir, poi.raah.ir) ---------- */
const DEVICE = crypto.randomUUID(), SESSION = crypto.randomUUID();
const baladHeaders = () => ({ "User-Agent": UA, Accept: "application/json, text/plain, */*", "Accept-Language": "fa-IR,fa;q=0.9", Referer: "https://balad.ir/", Origin: "https://balad.ir", "app-session": SESSION, platform: "web", "search-session": crypto.randomUUID(), "device-id": DEVICE });
function view(lat: number, lng: number, km: number, box?: { n: number; s: number; w: number; e: number }) {
  const dlat = km / 111.32, dlng = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  const b = box ?? { n: lat + dlat, s: lat - dlat, w: lng - dlng, e: lng + dlng };
  const ring = [[b.w, b.n], [b.e, b.n], [b.e, b.s], [b.w, b.s], [b.w, b.n]];
  const zoom = km <= 0.5 ? 16 : km <= 1 ? 15 : km <= 2 ? 14 : km <= 5 ? 13 : km <= 10 ? 12 : 11;
  return { polygon: ring.map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`).join("|"), zoom: String(zoom), camera: `${lng.toFixed(6)},${lat.toFixed(6)}` };
}
const qs = (o: Record<string, string>) => new URLSearchParams(o).toString();

/** A place name or address → coordinates (Balad search v6). */
export async function geocode(text: string, near = { lat: 35.7, lng: 51.41 }): Promise<{ name: string; lat: number; lng: number } | null> {
  const body = await json<{ results?: { type?: string; maintext?: string; center_point?: { coordinates?: [number, number] } | [number, number] }[] }>(await fetch(`https://search.raah.ir/v6/?${qs({ text, ...view(near.lat, near.lng, 25) })}`, { headers: baladHeaders(), signal: T(), cache: "no-store" }));
  const r = (body.results ?? []).find((x) => x.type !== "query_suggestion" && x.maintext && x.center_point);
  if (!r) return null;
  const c = Array.isArray(r.center_point) ? r.center_point : r.center_point?.coordinates;
  return c ? { name: r.maintext!, lat: c[1], lng: c[0] } : null;
}

/** Places of one kind (cinema, shoe shop, pharmacy…) around a point or inside a box, as balad.ir lists them. */
export async function places(what: string, at: { lat: number; lng: number }, km = 2.5, box?: { n: number; s: number; w: number; e: number }): Promise<Item[]> {
  const v = view(at.lat, at.lng, km, box);
  const first = await json<{ bundle_slug?: string; "poi-tokens"?: string[] }>(await fetch(`https://search.raah.ir/v4/submit/?${qs({ text: what, ...v })}`, { headers: baladHeaders(), signal: T(), cache: "no-store" }));
  let tokens = first["poi-tokens"] ?? [];
  if (first.bundle_slug) {
    const b = await json<{ "poi-tokens"?: string[] }>(await fetch(`https://search.raah.ir/v4/bundle-search/?${qs({ slug: first.bundle_slug, ...v })}`, { headers: { ...baladHeaders(), platform: "web" }, signal: T(), cache: "no-store" }));
    tokens = b["poi-tokens"] ?? tokens;
  }
  tokens = tokens.filter((t) => typeof t === "string").slice(0, 10);
  if (!tokens.length) return [];
  const bulk = await json<{ items?: { token?: string; name?: string; category?: string; address?: string; telephone?: string; rating?: { score?: number; count?: number }; geometry?: { coordinates?: [number, number] } }[] }>(await fetch(`https://poi.raah.ir/web/v4/preview-bulk/${tokens.join(",")}`, { headers: baladHeaders(), signal: T(), cache: "no-store" }));
  return (bulk.items ?? []).filter((p) => p.token && p.name).map((p) => ({
    title: p.name!, sub: p.address, source: "بلد", url: `https://balad.ir/p/${p.token}`, rating: p.rating?.score ?? null,
    meta: [p.category, p.rating?.count ? `${p.rating.count} نظر` : undefined].filter(Boolean) as string[],
    lat: p.geometry?.coordinates?.[1], lng: p.geometry?.coordinates?.[0],
  }));
}

/* ---------- Snappfood (snapp-mcp: /search/api/v5/search) ---------- */
type SfVendor = { code?: string; vendorCode?: string; title?: string; name?: string; is_open?: boolean; isOpen?: boolean; deliveryFee?: number; logo?: string; lat?: number; lon?: number; rating?: number };
type SfItem = { id?: number; title?: string; price?: number; priceAfterDiscount?: number; discountedPrice?: number; normalized_rating?: number; is_ads?: boolean; images?: { image?: string }[]; image?: string; vendor?: SfVendor; vendorCode?: string; vendorTitle?: string; vendor_title?: string };
export async function snappfood(q: string, at: { lat: number; lng: number }): Promise<Item[]> {
  const u = new URL("https://snappfood.ir/search/api/v5/search");
  for (const [k, v] of Object.entries({ lat: String(at.lat), long: String(at.lng), query: q, page: "0", page_size: "40", optionalClient: "PWA", client: "PWA", deviceType: "PWA", appVersion: "6.0.0" })) u.searchParams.set(k, v);
  const body = await json<{ data?: { product_variations?: { items?: SfItem[] }; vendor?: { items?: SfVendor[] } } }>(await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://snappfood.ir/" }, signal: T(), cache: "no-store" }));
  const vendors = body.data?.vendor?.items ?? [];
  const byCode = new Map(vendors.map((v) => [v.code ?? v.vendorCode ?? "", v]));
  const rows = (body.data?.product_variations?.items ?? []).filter((it) => !it.is_ads);
  // Snappfood shows Toman; some answers carry Rial. A dish over 2 million is Rial.
  const prices = rows.map((it) => it.priceAfterDiscount ?? it.discountedPrice ?? it.price ?? 0).filter(Boolean).sort((a, b) => a - b);
  const k = (prices[Math.floor(prices.length / 2)] ?? 0) > 2_000_000 ? 10 : 1;
  const seen = new Set<string>();
  const out: Item[] = [];
  for (const it of rows) {
    const code = it.vendor?.code ?? it.vendor?.vendorCode ?? it.vendorCode ?? "";
    const v: SfVendor = { ...(byCode.get(code) ?? {}), ...(it.vendor ?? {}) };
    const name = v.title ?? v.name ?? it.vendorTitle ?? it.vendor_title;
    if (!name || seen.has(code || name) || v.is_open === false || v.isOpen === false) continue;
    seen.add(code || name);
    const p = it.priceAfterDiscount ?? it.discountedPrice ?? it.price;
    out.push({ title: name, sub: it.title, price: p ? Math.round(p / k) : null, priceNote: "برای این غذا", source: "اسنپ‌فود", url: code ? `https://snappfood.ir/restaurant/menu/${code}` : "https://snappfood.ir", image: it.images?.[0]?.image ?? it.image ?? v.logo, rating: it.normalized_rating ? Math.round(it.normalized_rating * 5) / 10 : null, meta: v.deliveryFee ? [`ارسال ${v.deliveryFee.toLocaleString("fa-IR")} تومان`] : undefined });
    if (out.length >= 9) break;
  }
  // No dish rows with a restaurant name: list the restaurants themselves.
  if (!out.length) for (const v of vendors) { const name = v.title ?? v.name; if (name && v.is_open !== false) out.push({ title: name, source: "اسنپ‌فود", url: v.code ? `https://snappfood.ir/restaurant/menu/${v.code}` : "https://snappfood.ir", image: v.logo, rating: v.rating ?? null }); }
  return out;
}

/* ---------- Jabama (jabama-mcp: its own Persian request parser, then the listing search) ---------- */
export async function jabama(text: string): Promise<{ items: Item[]; understood: string[] }> {
  type Parsed = { search_patch?: Record<string, unknown>; titles?: { title?: string }[] };
  const parsedRaw = await json<Parsed & { result?: Parsed }>(await fetch("https://gw.jabama.com/api/taraaz/v1/search/descriptive/legacy", { method: "POST", headers: { "User-Agent": UA, Accept: "application/json", "Content-Type": "application/json", Referer: "https://www.jabama.com/" }, body: JSON.stringify({ requirement: text }), signal: T(), cache: "no-store" }));
  // gw.jabama.com wraps its answers in { result: … }.
  const parsed: Parsed = parsedRaw.result ?? parsedRaw;
  const patch = parsed.search_patch ?? {};
  const loose = Object.fromEntries(Object.entries(patch).filter(([k]) => k !== "date" && k !== "price" && k !== "capacity"));
  // Try the full parse first; if the dates or price leave nothing, relax them, then drop the parse altogether.
  for (const extra of [patch, loose, {}]) {
    const items = await jabamaList({ "page-size": 9, "page-number": 1, ...extra });
    if (items.length) return { items, understood: (parsed.titles ?? []).map((t) => t.title ?? "").filter(Boolean) };
  }
  return { items: [], understood: (parsed.titles ?? []).map((t) => t.title ?? "").filter(Boolean) };
}

type JbItem = { code?: string | number; name?: string; type?: string; kind?: string; image?: string; images?: string[]; min_price?: number; location?: { city?: string; province?: string; cityFa?: string } | null; price?: { discountedPrice?: number; perNight?: number; isDefaultDate?: boolean; nights_count?: number }; rate_review?: { score?: number; count?: number } | null; capacity?: { base?: number } | null };
async function jabamaList(body: Record<string, unknown>): Promise<Item[]> {
  const raw = await json<{ items?: JbItem[]; result?: { items?: JbItem[] } }>(await fetch("https://gw.jabama.com/api/taraaz/v4/search/merchandising/legacy-plp/all?platform=desktop&allowEmptyCity=true&hasUnitRoom=true&guarantees=false", { method: "POST", headers: { "User-Agent": UA, Accept: "application/json", "Content-Type": "application/json", Referer: "https://www.jabama.com/" }, body: JSON.stringify(body), signal: T(10000), cache: "no-store" }));
  const list = raw.result?.items ?? raw.items ?? [];
  return list.map((it) => {
    const dated = it.price && !it.price.isDefaultDate && it.price.discountedPrice;
    const rial = dated ? it.price!.discountedPrice! : it.price?.perNight ?? it.min_price ?? null;
    const kind = it.type ?? it.kind ?? "stay";
    return {
      title: it.name ?? "", sub: [it.location?.cityFa ?? it.location?.city, it.capacity?.base ? `تا ${it.capacity.base} نفر` : null].filter(Boolean).join(" · "),
      price: rial ? Math.round(rial / 10) : null, priceNote: dated ? `برای ${it.price?.nights_count ?? ""} شب` : "هر شب، از",
      source: "جاباما", url: it.code ? `https://www.jabama.com/stay/${kind}-${it.code}` : "https://www.jabama.com",
      image: it.image ?? it.images?.[0], rating: it.rate_review?.score ?? null,
    } as Item;
  }).filter((x) => x.title);
}

/* ---------- Ganjoor (ganjoor-mcp: /ganjoor/hafez/faal) ---------- */
export async function hafez(): Promise<{ title: string; couplets: string[]; url: string }> {
  const f = await json<{ id: number }>(await fetch("https://api.ganjoor.net/api/ganjoor/hafez/faal", { headers: { "User-Agent": UA, Accept: "application/json" }, signal: T(), cache: "no-store" }));
  const p = await json<{ fullTitle?: string; fullUrl?: string; verses?: { text?: string; coupletIndex?: number }[] }>(await fetch(`https://api.ganjoor.net/api/ganjoor/poem/${f.id}?catInfo=false&rhymes=false&recitations=false&images=false&songs=false&comments=false&verseDetails=true&navigation=false`, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: T(), cache: "no-store" }));
  const groups = new Map<number | string, string[]>();
  (p.verses ?? []).forEach((v, i) => { const k = v.coupletIndex ?? `s${i}`; groups.set(k, [...(groups.get(k) ?? []), v.text ?? ""]); });
  return { title: p.fullTitle ?? "فال حافظ", couplets: [...groups.values()].map((h) => h.join(" / ")).slice(0, 7), url: `https://ganjoor.net${p.fullUrl ?? ""}` };
}

/* ---------- Probe: the shape (not the content) of what a service answers, to debug from the Iranian server ---------- */
export async function probe(service: string, q: string): Promise<unknown> {
  const shape = (v: unknown, depth = 0): unknown => {
    if (Array.isArray(v)) return depth > 3 ? `array(${v.length})` : { array: v.length, first: shape(v[0], depth + 1) };
    if (v && typeof v === "object") return depth > 5 ? "object" : Object.fromEntries(Object.entries(v).slice(0, 25).map(([k, x]) => [k, shape(x, depth + 1)]));
    return typeof v === "number" || typeof v === "boolean" ? `${typeof v}:${v}` : typeof v;
  };
  const go = async (url: string | URL, init?: RequestInit) => {
    const r = await fetch(url, { ...init, headers: { "User-Agent": UA, Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...(init?.headers ?? {}) }, signal: T(10000), cache: "no-store" });
    const text = await r.text();
    let body: unknown = text.slice(0, 200);
    try { body = shape(JSON.parse(text)); } catch {}
    return { status: r.status, body };
  };
  if (service === "snappfood") {
    const u = new URL("https://snappfood.ir/search/api/v5/search");
    for (const [k, v] of Object.entries({ lat: "35.7576", long: "51.37", query: q, page: "0", page_size: "40", optionalClient: "PWA", client: "PWA", deviceType: "PWA", appVersion: "6.0.0" })) u.searchParams.set(k, v);
    return go(u, { headers: { Referer: "https://snappfood.ir/" } });
  }
  if (service === "jabama") {
    const parse = await go("https://gw.jabama.com/api/taraaz/v1/search/descriptive/legacy", { method: "POST", body: JSON.stringify({ requirement: q }), headers: { Referer: "https://www.jabama.com/" } });
    const raw = await fetch("https://gw.jabama.com/api/taraaz/v1/search/descriptive/legacy", { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/json", Referer: "https://www.jabama.com/" }, body: JSON.stringify({ requirement: q }), signal: T(), cache: "no-store" }).then((r) => r.json()).catch(() => null);
    const list = await go("https://gw.jabama.com/api/taraaz/v4/search/merchandising/legacy-plp/all?platform=desktop&allowEmptyCity=true&hasUnitRoom=true&guarantees=false", { method: "POST", body: JSON.stringify({ "page-size": 3, "page-number": 1 }), headers: { Referer: "https://www.jabama.com/" } });
    return { parse, patch: raw?.search_patch ?? null, list };
  }
  return { error: "unknown service" };
}
