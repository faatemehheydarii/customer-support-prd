"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, CheckIcon, RotateCcwIcon, SparklesIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SCENARIOS } from "@/domain/shop/bundle";

/** L8 «خانه‌ات را با بودجه‌ات تجهیز کن»: a deterministic budget split over real catalog prices. No model call. */
export type SimProduct = { slug: string; name: string; brand: string; category: string; tier: number | null; imageUrl: string | null; price: number; store: string };

const fa = (n: number) => new Intl.NumberFormat("fa-IR").format(n);
const million = (n: number) => `${fa(Math.round(n / 100_000) / 10)} میلیون`;

/** Cheapest per category first; then upgrade where one more toman buys the most quality, until the budget runs out. */
function plan(items: SimProduct[], cats: string[], budget: number) {
  const byCat = cats.map((c) => items.filter((p) => p.category === c).sort((a, b) => a.price - b.price)).filter((l) => l.length);
  const pick = byCat.map((l) => l[0]);
  let total = pick.reduce((s, p) => s + p.price, 0);
  if (total > budget) return { pick, total, short: total - budget };
  for (;;) {
    let best: { i: number; p: SimProduct; gain: number } | null = null;
    byCat.forEach((list, i) => {
      for (const p of list) {
        const extra = p.price - pick[i].price;
        const q = (p.tier ?? 1) - (pick[i].tier ?? 1);
        if (extra <= 0 || q <= 0 || total + extra > budget) continue;
        const gain = q / extra;
        if (!best || gain > best.gain) best = { i, p, gain };
      }
    });
    if (!best) break;
    const b: { i: number; p: SimProduct } = best;
    total += b.p.price - pick[b.i].price;
    pick[b.i] = b.p;
  }
  return { pick, total, short: 0 };
}

/** The customer's own changes stay put; the rest is planned with what is left of the budget (Ava + review, Dec 14). */
function planWith(items: SimProduct[], cats: string[], budget: number, fixed: Record<string, string>) {
  const kept = cats.filter((c) => fixed[c]).map((c) => items.find((p) => p.slug === fixed[c])!).filter(Boolean);
  const keptSum = kept.reduce((s, p) => s + p.price, 0);
  const rest = plan(items, cats.filter((c) => !fixed[c]), Math.max(0, budget - keptSum));
  const pick = cats.map((c) => kept.find((p) => p.category === c) ?? rest.pick.find((p) => p.category === c)).filter((p): p is SimProduct => !!p);
  const total = pick.reduce((s, p) => s + p.price, 0);
  return { pick, total, short: Math.max(0, total - budget) };
}

export function HomeSimulator({ items, labels }: { items: SimProduct[]; labels: Record<string, string> }) {
  const [scenario, setScenario] = useState<string>(SCENARIOS[0].key);
  const [budget, setBudget] = useState(120_000_000);
  const [fixed, setFixed] = useState<Record<string, string>>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const allCats = useMemo<string[]>(() => [...SCENARIOS.find((s) => s.key === scenario)!.cats], [scenario]);
  const cats = useMemo(() => allCats.filter((c) => !removed.includes(c)), [allCats, removed]);
  const result = useMemo(() => planWith(items, cats, budget, fixed), [items, cats, budget, fixed]);
  const pickScenario = (k: string) => { setScenario(k); setFixed({}); setRemoved([]); };
  const swap = (p: SimProduct, dir: "cheaper" | "better") => {
    const list = items.filter((x) => x.category === p.category).sort((a, b) => a.price - b.price);
    const next = dir === "cheaper" ? [...list].reverse().find((x) => x.price < p.price) : list.find((x) => x.price > p.price && (x.tier ?? 1) >= (p.tier ?? 1));
    if (next) setFixed((f) => ({ ...f, [p.category]: next.slug }));
  };
  const canSwap = (p: SimProduct, dir: "cheaper" | "better") =>
    items.some((x) => x.category === p.category && (dir === "cheaper" ? x.price < p.price : x.price > p.price && (x.tier ?? 1) >= (p.tier ?? 1)));
  const changed = Object.keys(fixed).length > 0 || removed.length > 0;
  const ask = `می‌خواهم ${cats.map((c) => labels[c]).join("، ")} بخرم با بودجه کل ${million(budget)} تومان`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-label text-sidebar-muted-foreground">۱. پکیج چه وسایلی داشته باشد؟</legend>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={scenario === s.key}
                onClick={() => pickScenario(s.key)}
                className={cn(
                  "rounded-full border px-4 py-2 text-label transition-colors",
                  scenario === s.key ? "border-lime bg-lime text-foreground" : "border-sidebar-muted-foreground/40 text-sidebar-foreground hover:border-sidebar-foreground",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-3">
          <label htmlFor="sim-budget" className="text-label text-sidebar-muted-foreground">۲. بودجه کل شما</label>
          <output htmlFor="sim-budget" className="flex items-baseline gap-3 font-display text-hero leading-tight text-sidebar-foreground">{million(budget)}<span className="font-sans text-body-lg text-sidebar-muted-foreground">تومان</span></output>
          <input
            id="sim-budget"
            type="range"
            min={40_000_000}
            max={400_000_000}
            step={5_000_000}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-[var(--lime)]"
          />
          <div className="flex justify-between text-caption text-sidebar-muted-foreground"><span>۴۰ میلیون</span><span>۴۰۰ میلیون</span></div>
        </div>
        <div className="rounded-2xl bg-ink-soft p-4 text-body text-sidebar-foreground" role="status" aria-live="polite">
          {result.short > 0 ? (
            <>با این بودجه حتی ارزان‌ترین گزینه‌ها هم جا نمی‌شوند؛ <b>{million(result.short)}</b> کم است.</>
          ) : (
            <>جمع پکیج <b className="text-lime">{million(result.total)}</b> · باقی‌مانده {million(budget - result.total)}</>
          )}
          <p className="mt-2 text-caption text-sidebar-muted-foreground">
            چطور چیده شد: اول ارزان‌ترین گزینه‌ی هر وسیله، بعد با باقی‌مانده‌ی بودجه، وسیله‌ای که با کمترین پول بیشترین ارتقای کیفیت را می‌گیرد یک پله بهتر می‌شود. هر وسیله را خودتان هم می‌توانید عوض یا حذف کنید.
          </p>
          {changed && (
            <button type="button" onClick={() => { setFixed({}); setRemoved([]); }} className="mt-2 inline-flex items-center gap-1.5 text-caption text-lime underline-offset-4 hover:underline">
              <RotateCcwIcon className="size-3.5" aria-hidden />برگشت به پکیج پیشنهادی
            </button>
          )}
        </div>
        <Link href={`/app?q=${encodeURIComponent(ask)}`} className="inline-flex w-fit items-center gap-2 rounded-full bg-lime px-6 py-3 text-label font-bold text-foreground hover:bg-lime/85">
          <SparklesIcon className="size-4" aria-hidden />این پکیج را با دستیار کامل کنید
          <ArrowLeftIcon className="size-4" aria-hidden />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {result.pick.map((p) => (
          <li key={p.category} className="rise-in flex flex-col gap-2 rounded-2xl bg-card p-3 text-foreground">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
              {p.imageUrl ? <img src={p.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" loading="lazy" /> : null}
            </div>
            <span className="text-caption text-muted-foreground">{labels[p.category]}</span>
            <span className="line-clamp-2 min-h-10 text-label">{p.name}</span>
            <span className="mt-auto flex items-center justify-between text-label font-bold">
              {million(p.price)}
              {(p.tier ?? 1) >= 3 && <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-caption font-medium"><CheckIcon className="size-3" aria-hidden />رده بالا</span>}
            </span>
            <span className="text-caption text-muted-foreground">ارزان‌ترین در {p.store}</span>
            <span className="mt-1 flex flex-wrap gap-1">
              <button type="button" disabled={!canSwap(p, "cheaper")} onClick={() => swap(p, "cheaper")} className="inline-flex items-center gap-1 rounded-full border border-foreground/15 px-2 py-1 text-caption hover:bg-muted disabled:opacity-40" aria-label={`${labels[p.category]} ارزان‌تر`}><ArrowDownIcon className="size-3" aria-hidden />ارزان‌تر</button>
              <button type="button" disabled={!canSwap(p, "better")} onClick={() => swap(p, "better")} className="inline-flex items-center gap-1 rounded-full border border-foreground/15 px-2 py-1 text-caption hover:bg-muted disabled:opacity-40" aria-label={`${labels[p.category]} بهتر`}><ArrowUpIcon className="size-3" aria-hidden />بهتر</button>
              {cats.length > 1 && <button type="button" onClick={() => { setRemoved((r) => [...r, p.category]); setFixed((f) => { const n = { ...f }; delete n[p.category]; return n; }); }} className="inline-flex items-center rounded-full border border-foreground/15 p-1 text-caption hover:bg-muted" aria-label={`حذف ${labels[p.category]} از پکیج`}><XIcon className="size-3.5" aria-hidden /></button>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
