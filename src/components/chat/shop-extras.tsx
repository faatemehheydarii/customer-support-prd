"use client";
import { useState } from "react";
import { ChevronDownIcon, MapPinIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { ChatView, ShopBlock } from "@/contracts/chat";

type Compare = Extract<ShopBlock, { kind: "compare" }>;
type ImageBlock = Extract<ShopBlock, { kind: "image" }>;
type StoreBlock = Extract<ShopBlock, { kind: "store" }>;

/** C17 comparison (US-08-05), direction A: a dark decision panel. Each row is a need/spec with its label on top and one
 * value per product below, so it fits a phone without sideways scrolling (Ava, Dec 12). Differing rows get a lime dot. */
export function CompareTable({ block }: { block: Compare }) {
  const n = block.columns.length;
  const cols = n === 3 ? "grid-cols-3" : "grid-cols-2";
  return (
    <div className="flex flex-col gap-4 rounded-[28px] bg-foreground p-4 text-sidebar-foreground sm:p-6">
      <div className={cn("grid gap-3", cols)}>
        {block.columns.map((c) => (
          <div key={c.productId} className="flex min-w-0 flex-col items-center gap-2 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
              {c.imageUrl ? <img src={c.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
            </span>
            <span className="line-clamp-2 text-caption font-bold">{c.name}</span>
          </div>
        ))}
      </div>
      <dl className="flex flex-col gap-2">
        {block.rows.map((r) => (
          <div key={r.label} className={cn("flex flex-col gap-2 rounded-2xl p-3", r.differs ? "bg-ink-soft" : "bg-ink-soft/50")}>
            <dt className={cn("flex items-center gap-2 text-caption", r.differs ? "text-sidebar-foreground" : "text-sidebar-muted-foreground")}>
              {r.differs && <span className="size-1.5 shrink-0 rounded-full bg-lime" />}
              {r.label}
              {r.differs && <span className="sr-only">(متفاوت)</span>}
            </dt>
            <div className={cn("grid gap-3", cols)}>
              {r.values.map((v, i) => (
                <dd key={i} className={cn("min-w-0 text-center text-body", r.differs && "font-medium", v === "اطلاعات ثبت نشده" && "text-sidebar-muted-foreground")}>{v}</dd>
              ))}
            </div>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col gap-2 border-t border-sidebar-active pt-4 text-body">
        {block.fits.map((f) => <li key={f} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-lime" aria-hidden />{f}</li>)}
      </ul>
    </div>
  );
}

/** C16 image reading (EP-10): untick what is wrong, then confirm. */
export function ImageReading({ block, active, onConfirm }: { block: ImageBlock; active: boolean; onConfirm: (keep: string[]) => void }) {
  const [keep, setKeep] = useState(() => new Set(block.labels.map((l) => l.key)));
  const done = block.status === "confirmed" || !active;
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-2">
        {block.labels.map((l) => (
          <li key={l.key}>
            <label className={cn("flex items-center gap-2 rounded-full border px-3 py-1 text-caption", keep.has(l.key) ? "border-primary bg-background" : "opacity-60")}>
              <Checkbox
                checked={keep.has(l.key)}
                disabled={done}
                onCheckedChange={(v) => setKeep((s) => { const n = new Set(s); if (v === true) n.add(l.key); else n.delete(l.key); return n; })}
              />
              {l.label}: {l.value}
            </label>
          </li>
        ))}
      </ul>
      {block.status === "confirmed" ? (
        <span className="text-caption text-muted-foreground">تأیید شد</span>
      ) : (
        <Button size="sm" className="w-fit" disabled={done} onClick={() => onConfirm([...keep])}>درسته، ادامه بده</Button>
      )}
    </div>
  );
}

export function StoreBranches({ block }: { block: StoreBlock }) {
  return (
    <ul className="flex flex-col gap-2">
      {block.branches.map((b) => (
        <li key={b.name} className="flex items-start gap-2 rounded-md border bg-background p-2 text-caption">
          <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">{b.name}</span> — {b.address}
            <br />
            {b.hours}
            {b.mapUrl && (
              <a href={b.mapUrl} target="_blank" rel="noopener noreferrer" className="ms-2 text-primary hover:font-bold">نقشه</a>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** RN needs summary (US-08-01): each criterion removable; budget editable; «شروع دوباره». */
export function NeedsSummary({ needs, disabled, onRemove, onBudget, onReset, compact }: {
  needs: ChatView["needs"];
  disabled: boolean;
  onRemove: (key: string) => void;
  onBudget: (toman: number) => void;
  onReset: () => void;
  compact?: boolean;
}) {
  const [budget, setBudget] = useState("");
  const [open, setOpen] = useState(!compact);
  const submitBudget = () => {
    const n = Number(budget.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[^\d.]/g, ""));
    if (n > 0) { onBudget(Math.round(n * 1_000_000)); setBudget(""); }
  };
  return (
    <section aria-label="نیازهای شما" className={cn("flex flex-col gap-3", compact ? "border-b border-foreground/10 bg-secondary/60 px-4 py-2" : "p-5")}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={compact ? "text-label font-bold" : "font-display text-title-lg"}>نیازهای شما</h2>
        {compact && needs.length > 0 && (
          <Button size="sm" variant="ghost" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
            {open ? "بستن" : `${needs.length.toLocaleString("fa-IR")} مورد`}
            <ChevronDownIcon className={cn("transition-transform", open && "rotate-180")} aria-hidden />
          </Button>
        )}
      </div>
      {needs.length === 0 ? (
        <p className="text-caption text-muted-foreground">هنوز چیزی نگفته‌اید. بگویید دنبال چه هستید؛ نیازهایتان اینجا جمع می‌شود.</p>
      ) : open && (
        <>
          <ul className="flex flex-wrap gap-2">
            {needs.map((n) => (
              <li key={n.key + n.value} className="rise-in flex items-center gap-1 rounded-full bg-lime py-1 ps-3 pe-1 text-caption font-medium">
                <span className="opacity-70">{n.label}:</span> {n.value}
                <button className="rounded-full p-1 hover:bg-foreground/10 disabled:opacity-50" disabled={disabled} aria-label={`حذف ${n.label}`} onClick={() => onRemove(n.key)}>
                  <XIcon className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitBudget()}
              inputMode="decimal"
              placeholder="بودجه جدید (میلیون تومان)"
              aria-label="بودجه جدید به میلیون تومان"
              className="h-9 min-w-0 flex-1 rounded-full border border-input bg-card px-4 py-0 text-caption leading-9"
            />
            <Button size="sm" variant="outline" disabled={disabled || !budget} onClick={submitBudget}>اعمال</Button>
          </div>
          <Button size="sm" variant="outline" className="w-fit" disabled={disabled} onClick={onReset}><RotateCcwIcon aria-hidden />شروع دوباره</Button>
        </>
      )}
    </section>
  );
}
