"use client";
import { useState } from "react";
import { CheckIcon, ChevronDownIcon, ExternalLinkIcon, RulerIcon, StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { faMinutesAgo, faPrice } from "@/lib/format";
import type { ShopCard, ShopOfferView } from "@/contracts/chat";

// C13 product card v3, C14 action row, C15 store list (PRD-05a §5a.v3; EP-08, EP-09).

export function freshnessOf(o: ShopOfferView, now = new Date()): "fresh" | "stale" | "unknown" {
  if (!o.updatedAt || o.conflicting) return "unknown";
  if (o.sourceFailed) return "stale";
  return now.getTime() - new Date(o.updatedAt).getTime() <= o.thresholdMinutes * 60_000 ? "fresh" : "stale";
}

/** «به‌روزشده ۲۰ دقیقه پیش» (DEC-357); stale adds a warning (US-09-02). */
export function FreshnessTag({ o }: { o: ShopOfferView }) {
  const f = freshnessOf(o);
  if (f === "unknown") return <span className="text-caption text-muted-foreground">زمان به‌روزرسانی نامعلوم</span>;
  const ago = `به‌روزشده ${faMinutesAgo(o.updatedAt!)}`;
  return f === "fresh" ? (
    <span className="inline-flex items-center gap-1.5 text-caption text-muted-foreground"><span className="live-dot" />{ago}</span>
  ) : (
    <span className="text-caption text-warning">ممکن است تغییر کرده باشد · {ago}</span>
  );
}

function stockText(o: ShopOfferView) {
  if (freshnessOf(o) !== "fresh" || o.availability === "unknown") return { text: "موجودی نامشخص", cls: "text-muted-foreground" };
  return o.availability === "in_stock" ? { text: "موجود", cls: "text-success" } : { text: "ناموجود", cls: "text-destructive" };
}

function OfferRow({ o, onOpen }: { o: ShopOfferView; onOpen: () => void }) {
  const f = freshnessOf(o);
  const s = stockText(o);
  return (
    <li className="flex flex-col gap-1 border-t py-2 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-label"><StoreIcon className="size-4" aria-hidden />{o.storeName}</span>
        <span className="text-label font-semibold">{o.price !== null && f !== "unknown" ? faPrice(o.price) : "قیمت به‌روز نیست"}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className={cn("text-caption", s.cls)}>{s.text}</span>
        <FreshnessTag o={o} />
      </div>
      {(o.warranty || o.shipping || o.delivery) && (
        <span className="text-caption text-muted-foreground">{[o.warranty, o.shipping, o.delivery && `تحویل ${o.delivery}`].filter(Boolean).join(" · ")}</span>
      )}
      {o.url && (
        <a href={o.url} target="_blank" rel="noopener noreferrer" onClick={onOpen} className="flex w-fit items-center gap-1 text-caption font-medium text-primary hover:font-bold">
          مشاهده در فروشگاه <ExternalLinkIcon className="size-3.5" aria-hidden />
        </a>
      )}
    </li>
  );
}

type CardProps = { card: ShopCard; selected: boolean; onSelect: (on: boolean) => void; onOpen: (store: string) => void };

export function ShopProductCard({ card, selected, onSelect, onOpen }: CardProps) {
  const [open, setOpen] = useState<"stores" | "fit" | null>(null);
  const best = card.offers.find((o) => o.storeSlug === card.bestStore) ?? null;
  const others = card.offers.length - (best ? 1 : 0);
  const toggle = (k: "stores" | "fit") => setOpen((x) => (x === k ? null : k));
  return (
    <article className={cn("rise-in flex flex-col overflow-hidden rounded-3xl bg-card text-body shadow-sm ring-1 ring-foreground/5 transition-shadow", selected && "ring-2 ring-foreground")}>
      <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-5">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
        {card.imageUrl ? <img src={card.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" loading="lazy" /> : <span className="text-caption text-muted-foreground">عکس این محصول ثبت نشده</span>}
        {card.seenBefore && <span className="absolute start-3 top-3 rounded-full bg-muted px-2.5 py-0.5 text-caption text-muted-foreground">قبلاً دیده‌اید</span>}
        <label className="absolute end-3 top-3 flex cursor-pointer items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-caption shadow-sm">
          <Checkbox checked={selected} onCheckedChange={(v) => onSelect(v === true)} aria-label={`مقایسه ${card.name}`} />
          مقایسه
        </label>
      </div>
      <div className="flex flex-col gap-3 p-4">
        {!!card.fits?.length && (
          <ul className="flex flex-wrap gap-1.5" aria-label="جور با خواسته‌های شما">
            {card.fits.map((f) => (
              <li key={f} className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-0.5 text-caption font-medium"><CheckIcon className="size-3" aria-hidden />{f}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-col gap-1">
          <h3 className="text-body-lg font-bold leading-7">{card.name}</h3>
          <p className="text-body text-muted-foreground">{card.reason}</p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground">
          {card.specs.map(([k, v]) => <li key={k}>{k.replace(/\s*\(.+\)/, "")}: <span className="text-foreground">{v}</span></li>)}
        </ul>
        {best ? (
          <div className="flex flex-col gap-1.5 border-t border-foreground/10 pt-3">
            <div className="flex flex-col gap-1">
              <span className="font-display text-display leading-none">{faPrice(best.price!).replace(" تومان", "")}<span className="ms-1 font-sans text-caption text-muted-foreground">تومان</span></span>
              <span className="text-caption text-muted-foreground">{best.storeName}{others > 0 ? ` · ارزان‌ترین از ${(others + 1).toLocaleString("fa-IR")} فروشگاه` : ""}</span>
            </div>
            <FreshnessTag o={best} />
          </div>
        ) : (
          <span className="rounded-xl bg-warning-subtle px-3 py-2 text-caption text-warning">قیمت این محصول الان به‌روز نیست</span>
        )}
        <div className="flex flex-wrap gap-2">
          {best?.url && (
            <a href={best.url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen(best.storeSlug)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-caption font-medium text-background hover:bg-primary-hover">
              خرید از {best.storeName}<ExternalLinkIcon className="size-3.5" aria-hidden />
            </a>
          )}
          <Button size="sm" variant="outline" className="h-9" onClick={() => toggle("stores")} aria-expanded={open === "stores"}>
            فروشگاه‌ها<ChevronDownIcon className={cn("transition-transform", open === "stores" && "rotate-180")} />
          </Button>
          {card.dims?.w && (
            <Button size="sm" variant="outline" className="h-9" onClick={() => toggle("fit")} aria-expanded={open === "fit"}>
              <RulerIcon />جا می‌شه؟
            </Button>
          )}
        </div>
        {open === "stores" && (
          <ul className="rounded-2xl bg-muted px-3">
            {card.offers.map((o) => <OfferRow key={o.storeSlug} o={o} onOpen={() => onOpen(o.storeSlug)} />)}
          </ul>
        )}
        {open === "fit" && card.dims && <FitCheck dims={card.dims} />}
      </div>
    </article>
  );
}

/** «جا می‌شود؟»: the product's outline drawn to scale inside the customer's space. Pure arithmetic on catalog dimensions. */
function FitCheck({ dims }: { dims: NonNullable<ShopCard["dims"]> }) {
  const [w, setW] = useState(dims.w ? String(Math.ceil(dims.w / 10) * 10) : "");
  const [h, setH] = useState(dims.h ? String(Math.ceil(dims.h / 10) * 10 + 10) : "");
  const sw = Number(w.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) || 0;
  const sh = Number(h.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))) || 0;
  const pw = dims.w ?? 0, ph = dims.h ?? 0;
  const scale = 140 / Math.max(sw, sh, pw, ph, 1);
  const fitsW = sw >= pw, fitsH = !ph || !sh || sh >= ph;
  const ok = sw > 0 && fitsW && fitsH;
  const fa = (n: number) => Math.round(n).toLocaleString("fa-IR");
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-muted p-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex min-w-0 flex-col gap-1.5 text-caption whitespace-nowrap">عرض جا (سانت)
          <input inputMode="numeric" value={w} onChange={(e) => setW(e.target.value)} className="h-10 w-full rounded-full border border-input bg-card px-4 py-0 text-body leading-10" />
        </label>
        {!!ph && (
          <label className="flex min-w-0 flex-col gap-1.5 text-caption whitespace-nowrap">ارتفاع جا (سانت)
            <input inputMode="numeric" value={h} onChange={(e) => setH(e.target.value)} className="h-10 w-full rounded-full border border-input bg-card px-4 py-0 text-body leading-10" />
          </label>
        )}
      </div>
      <div className="flex items-center gap-4 rounded-xl bg-card p-3">
        <svg width="96" height="96" viewBox="0 0 160 160" role="img" aria-label={ok ? "جا می‌شود" : "جا نمی‌شود"} className="shrink-0">
          {sw > 0 && <rect x={(160 - sw * scale) / 2} y={160 - (sh || ph) * scale} width={sw * scale} height={(sh || ph) * scale} fill="none" stroke="var(--foreground)" strokeDasharray="4 4" rx="4" />}
          <rect x={(160 - pw * scale) / 2} y={160 - ph * scale} width={pw * scale} height={ph * scale} rx="6" fill={ok ? "var(--lime)" : "var(--danger-subtle)"} stroke={ok ? "var(--lime-deep)" : "var(--destructive)"} />
        </svg>
        <p className={cn("min-w-0 flex-1 text-body", ok ? "text-foreground" : "text-destructive")} role="status">
          {sw === 0 ? "اندازه‌ی جای خالی رو بنویسید." : ok
            ? `جا می‌شه؛ ${fa(sw - pw)} سانت از عرض اضافه می‌مونه.`
            : !fitsW ? `جا نمی‌شه؛ ${fa(pw - sw)} سانت عرض کمه.` : `جا نمی‌شه؛ ${fa(ph - sh)} سانت ارتفاع کمه.`}
        </p>
      </div>
      <span className="text-caption text-muted-foreground">ابعاد دستگاه: {fa(pw)}×{fa(ph)}{dims.d ? `×${fa(dims.d)}` : ""} سانت. برای تهویه چند سانت فاصله بذارید.</span>
    </div>
  );
}

const FEEDBACK = [
  ["cheaper", "ارزان‌تر"],
  ["better", "کیفیت بالاتر"],
  ["other_brand", "برند دیگر"],
  ["other_design", "طراحی متفاوت"],
] as const;

export function ShopActions({ more, active, onMore, onFeedback }: { more: boolean; active: boolean; onMore: () => void; onFeedback: (v: (typeof FEEDBACK)[number][0]) => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl bg-card/60 p-4">
      <span className="text-caption text-muted-foreground">دنبال چیز دیگه‌ای هستید؟ بگید چی عوض بشه:</span>
      <div className="flex flex-wrap gap-2">
      {more && <Button size="sm" disabled={!active} onClick={onMore}>پیشنهادهای بیشتر</Button>}
      {FEEDBACK.map(([k, label]) => (
        <Button key={k} size="sm" variant="outline" className="h-9 rounded-full border-foreground/20 bg-card" disabled={!active} onClick={() => onFeedback(k)}>{label}</Button>
      ))}
      </div>
    </div>
  );
}
