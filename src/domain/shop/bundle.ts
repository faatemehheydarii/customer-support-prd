// Package: several appliances, one budget, offers from different partner stores (Ava, 2026-12-14).
// Deterministic. Ranking is by price and quality tier only (ND-43).
import { bestOffer, rank } from "./rank";
import type { Bundle, ShopOffer, ShopProduct } from "./types";

export const SCENARIOS = [
  { key: "first", label: "آشپزخانه خانه اول", cats: ["fridge", "stove", "microwave", "kettle"] },
  { key: "full", label: "تجهیز کامل خانه", cats: ["fridge", "washer", "dishwasher", "stove", "vacuum", "iron"] },
  { key: "small", label: "وسایل کوچک آشپزخانه", cats: ["airfryer", "coffee", "kettle", "microwave"] },
] as const;

export type BundleItem = { category: string; product: ShopProduct; offer: ShopOffer; canCheaper: boolean; canBetter: boolean };
export type BundlePlan = { items: BundleItem[]; total: number; short: number; missing: string[] };

type Priced = { p: ShopProduct; o: ShopOffer };

/** Products of one category with a fresh price, cheapest first. */
function pricedList(products: ShopProduct[], cat: string, now: Date): Priced[] {
  return rank(products, { category: cat }, now)
    .map((r) => ({ p: r.product, o: r.best ?? bestOffer(r.product, now) }))
    .filter((x): x is Priced => !!x.o && x.o.price !== null)
    .sort((a, b) => a.o.price! - b.o.price! || a.p.slug.localeCompare(b.p.slug));
}

/**
 * Cheapest per category first; then upgrade where one more toman buys the most quality, until the budget runs out.
 * Items the customer changed by hand (picks) stay as they are. No budget → the middle option of each category.
 */
export function planBundle(products: ShopProduct[], b: Bundle, now: Date): BundlePlan {
  const lists = b.cats.map((c) => ({ c, list: pricedList(products, c, now) }));
  const missing = lists.filter((l) => !l.list.length).map((l) => l.c);
  const live = lists.filter((l) => l.list.length);
  const pick = live.map(({ c, list }) => {
    const fixed = b.picks?.[c] ? list.find((x) => x.p.slug === b.picks![c]) : undefined;
    if (fixed) return fixed;
    return b.budget ? list[0] : list[Math.floor((list.length - 1) / 2)];
  });
  let total = pick.reduce((s, x) => s + x.o.price!, 0);
  if (b.budget && total <= b.budget) {
    for (;;) {
      let best: { i: number; x: Priced; gain: number } | null = null;
      live.forEach(({ c, list }, i) => {
        if (b.picks?.[c]) return;
        for (const x of list) {
          const extra = x.o.price! - pick[i].o.price!;
          const q = x.p.qualityTier - pick[i].p.qualityTier;
          if (extra <= 0 || q <= 0 || total + extra > b.budget!) continue;
          const gain = q / extra;
          if (!best || gain > best.gain) best = { i, x, gain };
        }
      });
      if (!best) break;
      const chosen: { i: number; x: Priced } = best;
      total += chosen.x.o.price! - pick[chosen.i].o.price!;
      pick[chosen.i] = chosen.x;
    }
  }
  const items = live.map(({ c, list }, i) => {
    const at = list.findIndex((x) => x.p.slug === pick[i].p.slug);
    return { category: c, product: pick[i].p, offer: pick[i].o, canCheaper: at > 0, canBetter: at < list.length - 1 };
  });
  return { items, total, short: b.budget ? Math.max(0, total - b.budget) : 0, missing };
}

/** One step cheaper or better in a category; the change is kept as the customer's own pick. */
export function swapInBundle(products: ShopProduct[], b: Bundle, cat: string, dir: "cheaper" | "better", now: Date): Bundle {
  const plan = planBundle(products, b, now);
  const cur = plan.items.find((x) => x.category === cat);
  if (!cur) return b;
  const list = pricedList(products, cat, now);
  const at = list.findIndex((x) => x.p.slug === cur.product.slug);
  const next = dir === "cheaper" ? list[at - 1] : list.slice(at + 1).find((x) => x.p.qualityTier >= cur.product.qualityTier) ?? list[at + 1];
  if (!next) return b;
  return { ...b, picks: { ...(b.picks ?? {}), [cat]: next.p.slug } };
}

export function removeFromBundle(b: Bundle, cat: string): Bundle {
  const picks = { ...(b.picks ?? {}) };
  delete picks[cat];
  return { ...b, cats: b.cats.filter((c) => c !== cat), picks };
}

/** Budget options for the first question: the cheapest possible total, then round steps above it. */
export function budgetOptions(products: ShopProduct[], cats: string[], now: Date): number[] {
  const min = cats.reduce((s, c) => s + (pricedList(products, c, now)[0]?.o.price ?? 0), 0);
  const step = min > 150_000_000 ? 50_000_000 : 25_000_000;
  const first = Math.ceil((min * 1.15) / step) * step;
  return [first, first + step * 2, first + step * 4];
}
