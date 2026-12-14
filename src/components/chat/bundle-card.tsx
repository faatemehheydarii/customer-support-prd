"use client";
import { ArrowDownIcon, ArrowUpIcon, ExternalLinkIcon, StoreIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { faPrice } from "@/lib/format";
import type { ShopBlock } from "@/contracts/chat";
import { FreshnessTag } from "./shop-cards";

type Block = Extract<ShopBlock, { kind: "bundle" }>;
type Op = "cheaper" | "better" | "remove";

// Package card (Ava, 2026-12-14): one row per appliance, the total against the budget, and a swap per row.
export function BundleCard({ block, active, onOp, onOpen }: { block: Block; active: boolean; onOp: (op: Op, category: string) => void; onOpen: (productId: string, store: string) => void }) {
  const over = block.budget !== null && block.total > block.budget;
  const pct = block.budget ? Math.min(100, Math.round((block.total / block.budget) * 100)) : 100;
  return (
    <section className="rise-in flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-sm ring-1 ring-foreground/5" aria-label="پکیج پیشنهادی">
      <header className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-label text-muted-foreground">جمع پکیج</span>
          <span className="font-display text-title">{faPrice(block.total)}</span>
        </div>
        {block.budget !== null && (
          <>
            <div className="h-2 overflow-hidden rounded-full bg-muted" role="presentation">
              <div className={cn("h-full rounded-full transition-[width] duration-500", over ? "bg-destructive" : "bg-lime")} style={{ width: `${pct}%` }} />
            </div>
            <span className={cn("text-caption", over ? "text-destructive" : "text-muted-foreground")}>
              {over ? `${faPrice(block.total - block.budget)} بیشتر از بودجه` : `${faPrice(block.budget - block.total)} از بودجه ${faPrice(block.budget)} باقی می‌ماند`}
            </span>
          </>
        )}
      </header>
      <ul className="flex flex-col gap-2">
        {block.items.map((it) => {
          const o = it.card.offers.find((x) => x.storeSlug === it.card.bestStore) ?? it.card.offers[0];
          return (
            <li key={it.category} className="flex gap-3 rounded-2xl bg-background/70 p-2.5">
              <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
                {it.card.imageUrl ? <img src={it.card.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" loading="lazy" /> : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-caption text-muted-foreground">{it.label}</span>
                <span className="truncate text-label font-bold">{it.card.name}</span>
                {o && (
                  <span className="flex flex-wrap items-center gap-x-2 text-caption">
                    <b>{o.price !== null ? faPrice(o.price) : "قیمت به‌روز نیست"}</b>
                    <span className="inline-flex items-center gap-1 text-muted-foreground"><StoreIcon className="size-3.5" aria-hidden />{o.storeName}</span>
                    <FreshnessTag o={o} />
                  </span>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {active && it.canCheaper && <RowButton onClick={() => onOp("cheaper", it.category)} icon={<ArrowDownIcon />}>ارزان‌تر</RowButton>}
                  {active && it.canBetter && <RowButton onClick={() => onOp("better", it.category)} icon={<ArrowUpIcon />}>بهتر</RowButton>}
                  {active && <RowButton onClick={() => onOp("remove", it.category)} icon={<XIcon />}>حذف از پکیج</RowButton>}
                  {o?.url && (
                    <a href={o.url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen(it.card.productId, o.storeSlug)} className="inline-flex items-center gap-1 px-1 text-caption font-medium text-primary hover:font-bold">
                      خرید از {o.storeName}<ExternalLinkIcon className="size-3.5" aria-hidden />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-caption text-muted-foreground">هر وسیله را از سایت همان فروشگاه می‌خرید. خانه‌آرا سفارش و پرداخت نمی‌گیرد.</p>
    </section>
  );
}

function RowButton({ children, icon, onClick }: { children: React.ReactNode; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex h-8 items-center gap-1 rounded-full border border-foreground/15 bg-card px-3 text-caption hover:border-foreground [&_svg]:size-3.5">
      {icon}{children}
    </button>
  );
}
