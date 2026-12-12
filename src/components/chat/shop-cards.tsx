"use client";
import { useState } from "react";
import { ChevronDownIcon, ExternalLinkIcon, StoreIcon } from "lucide-react";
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
    <span className="text-caption text-muted-foreground">{ago}</span>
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
  const [open, setOpen] = useState(false);
  const best = card.offers.find((o) => o.storeSlug === card.bestStore) ?? null;
  const others = card.offers.length - (best ? 1 : 0);
  return (
    <article className={cn("flex flex-col gap-2 rounded-lg border bg-background p-3 text-body", selected && "border-primary")}>
      <div className="flex gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- small SVG/WebP from our own storage */}
          {card.imageUrl ? <img src={card.imageUrl} alt="" className="size-full object-contain" /> : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-label font-semibold">{card.name}</h3>
          {card.seenBefore && <span className="w-fit rounded-full bg-muted px-2 text-caption text-muted-foreground">قبلاً دیده‌اید</span>}
          <span className="text-caption text-muted-foreground">{card.specs.map(([k, v]) => `${k.replace(/\s*\(.+\)/, "")}: ${v}`).join(" · ")}</span>
        </div>
      </div>
      <p className="rounded-md bg-success-subtle px-2 py-1 text-caption">{card.reason}</p>
      {best ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-title font-semibold">{faPrice(best.price!)}</span>
          <span className="text-caption">{best.storeName}{others > 0 ? ` · + ${others.toLocaleString("fa-IR")} فروشگاه دیگر` : ""}</span>
          <span className="w-full"><FreshnessTag o={best} /></span>
        </div>
      ) : (
        <span className="text-caption text-warning">قیمت به‌روز نیست</span>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-caption">
          <Checkbox checked={selected} onCheckedChange={(v) => onSelect(v === true)} aria-label={`مقایسه ${card.name}`} />
          مقایسه
        </label>
        <Button size="sm" variant="ghost" onClick={() => setOpen((x) => !x)} aria-expanded={open}>
          فروشگاه‌ها ({card.offers.length.toLocaleString("fa-IR")})
          <ChevronDownIcon className={cn("transition-transform", open && "rotate-180")} />
        </Button>
      </div>
      {open && (
        <ul className="rounded-md bg-card px-3">
          {card.offers.map((o) => <OfferRow key={o.storeSlug} o={o} onOpen={() => onOpen(o.storeSlug)} />)}
        </ul>
      )}
    </article>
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
    <div className="flex flex-wrap gap-2">
      {more && <Button size="sm" disabled={!active} onClick={onMore}>پیشنهادهای بیشتر</Button>}
      {FEEDBACK.map(([k, label]) => (
        <Button key={k} size="sm" variant="outline" className="rounded-full" disabled={!active} onClick={() => onFeedback(k)}>{label}</Button>
      ))}
    </div>
  );
}
