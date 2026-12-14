// Deterministic search, ranking, freshness and comparison (EP-08 US-08-02..05, EP-09 US-09-02).
// Ranking uses only fit to the customer's needs — never commission, ads or store (ND-43).
import type { CategoryInfo, Feedback, Freshness, Needs, ShopOffer, ShopProduct } from "./types";

export function freshness(o: ShopOffer, now: Date): Freshness {
  if (!o.updatedAt || o.conflicting) return "unknown";
  if (o.sourceFailed) return "stale";
  return now.getTime() - o.updatedAt.getTime() <= o.thresholdMinutes * 60_000 ? "fresh" : "stale";
}

/** Offers that can be shown: link is not broken (US-09-04). */
export const usableOffers = (p: ShopProduct) => p.offers.filter((o) => !o.urlBroken);

/** Lowest fresh price and its store (US-09-01). */
export function bestOffer(p: ShopProduct, now: Date): ShopOffer | null {
  const fresh = usableOffers(p).filter((o) => o.price !== null && freshness(o, now) === "fresh");
  return fresh.sort((a, b) => a.price! - b.price! || a.storeSlug.localeCompare(b.storeSlug))[0] ?? null;
}

/** Shown only if some offer is in stock or unknown (all offers out of stock with fresh data → hidden). */
function purchasable(p: ShopProduct, now: Date) {
  const offers = usableOffers(p);
  if (!offers.length) return false;
  return offers.some((o) => !(o.availability === "out_of_stock" && freshness(o, now) === "fresh"));
}

const ENERGY = ["A+++", "A++", "A+", "A", "B", "C"];
const num = (s: string | undefined) => (s ? Number(s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace("٫", ".").match(/[\d.]+/)?.[0] ?? NaN) : NaN);
const specText = (p: ShopProduct) => Object.entries(p.specs).map(([k, v]) => `${k} ${v}`).join(" ");
function featureOk(p: ShopProduct, f: string) {
  if (f === "آب‌سردکن") return p.specs["آب‌سردکن"] === "دارد";
  if (f === "اینورتر") return p.specs["موتور اینورتر"] === "دارد";
  if (f === "فر") return p.specs["فر"] === "دارد";
  return specText(p).includes(f);
}

export type Ranked = { product: ShopProduct; best: ShopOffer | null; score: number; matched: string[] };

/** Hard filters, then score. Returns all matches in order; the caller takes 3 at a time. */
export function rank(products: ShopProduct[], n: Needs, now: Date): Ranked[] {
  const out: Ranked[] = [];
  for (const p of products) {
    if (n.category && p.category !== n.category) continue;
    if (n.brandOut?.includes(p.brand)) continue;
    if (n.brandIn?.length && !n.brandIn.includes(p.brand)) continue;
    if (n.maxWidth && (p.widthCm ?? Infinity) > n.maxWidth) continue;
    if (n.excludeStyles?.length && p.style && n.excludeStyles.includes(p.style)) continue;
    if (!purchasable(p, now)) continue;
    const best = bestOffer(p, now);
    if ((n.budgetMax || n.budgetMin) && !best) continue; // budget needs a fresh price
    if (n.budgetMax && best!.price! > n.budgetMax) continue;
    if (n.budgetMin && best!.price! < n.budgetMin) continue;
    if (n.features?.some((f) => !featureOk(p, f))) continue;
    const matched: string[] = [];
    let score = 0;
    if (n.style && p.style === n.style) { score += 2; matched.push(`سبک ${p.style}`); }
    if (n.colors?.length && p.colors.some((c) => n.colors!.includes(c))) { score += 2; matched.push(p.colors.filter((c) => n.colors!.includes(c)).join(" و ")); }
    if (n.priority === "energy") score += 6 - Math.max(0, ENERGY.indexOf(p.specs["رده انرژی"] ?? "C"));
    if (n.priority === "quiet") score += Math.max(0, 80 - (num(p.specs["صدا (دسی‌بل)"]) || 80)) / 5;
    if (n.priority === "quality" || n.qualityFirst) score += p.qualityTier * (n.qualityFirst ? 10 : 2);
    if (n.priority === "price" && best?.price) score += 3 - Math.min(3, best.price / (n.budgetMax ?? best.price * 2));
    if (n.budgetMax && best?.price) score += 1 - Math.abs(n.budgetMax - best.price) / n.budgetMax; // closer to budget = more product for the money
    if (best) score += 0.5; // has a fresh price
    out.push({ product: p, best, score, matched });
  }
  return out.sort((a, b) => b.score - a.score || (a.best?.price ?? Infinity) - (b.best?.price ?? Infinity) || a.product.slug.localeCompare(b.product.slug));
}

/** Up to 3 key specs for the card: the category's compare keys first. */
export function keySpecs(p: ShopProduct, cat: CategoryInfo | undefined): [string, string][] {
  const keys = cat?.compare ?? Object.keys(p.specs);
  return keys.filter((k) => p.specs[k] && p.specs[k] !== "—").slice(0, 3).map((k) => [k, p.specs[k]]);
}

/** One reason line, only from stored data and the customer's needs (US-08-02). */
export function reasonLine(r: Ranked, n: Needs, cat: CategoryInfo | undefined, fmtPrice: (x: number) => string): string {
  const p = r.product;
  const parts: string[] = keySpecs(p, cat).slice(0, 2).map(([k, v]) => `${k.replace(/\s*\(.+\)/, "")} ${v}`);
  if (n.priority === "energy" && p.specs["رده انرژی"]) parts.push(`رده انرژی ${p.specs["رده انرژی"]}`);
  if (n.priority === "quiet" && p.specs["صدا (دسی‌بل)"]) parts.push(`صدا ${p.specs["صدا (دسی‌بل)"]} دسی‌بل`);
  if (n.maxWidth && p.widthCm) parts.push(`عرض ${p.widthCm} سانت`);
  parts.push(...r.matched);
  if (n.priority === "quality" || n.qualityFirst) parts.push(p.qualityTier === 3 ? "رده کیفیت بالا" : "رده کیفیت متوسط");
  if (n.budgetMax && r.best?.price) parts.push(n.budgetMax % 1_000_000 === 0 ? `زیر بودجه‌ی ${(n.budgetMax / 1_000_000).toLocaleString("fa-IR")} میلیونی شما` : `زیر بودجه‌ی ${fmtPrice(n.budgetMax)}`);
  return [...new Set(parts)].slice(0, 4).join(" · ");
}

/** Feedback → new needs (US-08-04, VL-31). `shown` = products of the last round. */
export function applyFeedback(n: Needs, f: Feedback, shown: Ranked[]): Needs {
  const next: Needs = { ...n };
  if (f === "cheaper") {
    const min = Math.min(...shown.map((r) => r.best?.price ?? Infinity));
    if (Number.isFinite(min)) next.budgetMax = min - 1;
    next.priority = "price";
  }
  if (f === "better") {
    next.qualityFirst = true;
    if (n.budgetMax) next.budgetMax = Math.round(n.budgetMax * 1.2);
  }
  if (f === "other_brand") next.brandOut = [...new Set([...(n.brandOut ?? []), ...shown.map((r) => r.product.brand)])];
  if (f === "other_design") next.excludeStyles = [...new Set([...(n.excludeStyles ?? []), ...shown.map((r) => r.product.style).filter((s): s is string => !!s)])];
  return next;
}

/** US-08-05: rows = category compare keys + fixed rows. Missing data → «اطلاعات ثبت نشده». */
export function compareTable(products: ShopProduct[], cat: CategoryInfo | undefined, now: Date, fmtPrice: (x: number) => string) {
  const NA = "اطلاعات ثبت نشده";
  const rows: { label: string; values: string[] }[] = [];
  rows.push({ label: "قیمت (کمترین معتبر)", values: products.map((p) => { const b = bestOffer(p, now); return b ? `${fmtPrice(b.price!)} · ${b.storeName}` : NA; }) });
  rows.push({ label: "برند و مدل", values: products.map((p) => `${p.brand} ${p.model}`) });
  for (const k of cat?.compare ?? []) rows.push({ label: k, values: products.map((p) => p.specs[k] && p.specs[k] !== "—" ? p.specs[k] : NA) });
  rows.push({ label: "ابعاد (عرض × عمق × ارتفاع، سانت)", values: products.map((p) => (p.widthCm ? `${p.widthCm} × ${p.depthCm} × ${p.heightCm}` : NA)) });
  rows.push({ label: "گارانتی", values: products.map((p) => p.warranty ?? NA) });
  rows.push({ label: "فروشگاه‌ها", values: products.map((p) => String(usableOffers(p).length)) });
  return rows.map((r) => ({ ...r, differs: new Set(r.values).size > 1 }));
}

/** «مناسب برای …» per product, from data only; a trait is named only if this product alone has it. */
export function fitLine(p: ShopProduct, all: ShopProduct[], now: Date): string {
  const only = <T,>(get: (x: ShopProduct) => T | undefined, best: (vals: T[]) => T) => {
    const vals = all.map(get).filter((v): v is T => v !== undefined && !(typeof v === "number" && Number.isNaN(v)));
    if (vals.length < 2) return false;
    const b = best(vals);
    return get(p) === b && vals.filter((v) => v === b).length === 1;
  };
  const price = (x: ShopProduct) => bestOffer(x, now)?.price ?? undefined;
  const energy = (x: ShopProduct) => { const e = ENERGY.indexOf(x.specs["رده انرژی"] ?? ""); return e >= 0 ? e : undefined; };
  const noise = (x: ShopProduct) => { const d = num(x.specs["صدا (دسی‌بل)"]); return Number.isNaN(d) ? undefined : d; };
  const parts: string[] = [];
  if (only(price, (v) => Math.min(...v))) parts.push("بودجه محدودتر");
  if (only((x) => x.qualityTier, (v) => Math.max(...v))) parts.push("کسی که دوام و کیفیت برایش مهم‌تر است");
  if (only(energy, (v) => Math.min(...v))) parts.push("مصرف برق کمتر");
  if (only(noise, (v) => Math.min(...v))) parts.push("خانه‌ای که صدای کم مهم است");
  if (only((x) => x.widthCm ?? undefined, (v) => Math.min(...v))) parts.push("جای کمتر");
  return parts.length ? `${p.name}: مناسب برای ${parts.slice(0, 2).join(" و ")}` : `${p.name}: گزینه میانه این مقایسه`;
}
