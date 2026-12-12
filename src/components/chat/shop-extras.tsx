"use client";
import { useState } from "react";
import { MapPinIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { ChatView, ShopBlock } from "@/contracts/chat";

type Compare = Extract<ShopBlock, { kind: "compare" }>;
type ImageBlock = Extract<ShopBlock, { kind: "image" }>;
type StoreBlock = Extract<ShopBlock, { kind: "store" }>;

/** C17 comparison table (US-08-05): differing rows bold; sideways scroll on narrow screens. */
export function CompareTable({ block }: { block: Compare }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-md border bg-background">
        <table className="w-full min-w-[420px] border-collapse text-caption">
          <thead>
            <tr className="bg-muted">
              <th className="p-2 text-start font-medium">ویژگی</th>
              {block.columns.map((c) => (
                <th key={c.productId} className="p-2 text-start font-semibold">{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => (
              <tr key={r.label} className={cn("border-t", r.differs && "font-semibold")}>
                <th className="p-2 text-start font-normal text-muted-foreground">{r.label}</th>
                {r.values.map((v, i) => (
                  <td key={i} className={cn("p-2", v === "اطلاعات ثبت نشده" && "text-muted-foreground")}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-col gap-1 text-body">
        {block.fits.map((f) => <li key={f}>{f}</li>)}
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
    <section aria-label="نیازهای شما" className={cn("flex flex-col gap-3", compact ? "border-b bg-card px-4 py-2" : "p-4")}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-label font-semibold">نیازهای شما</h2>
        {compact && needs.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => setOpen((x) => !x)}>{open ? "بستن" : `نمایش (${needs.length.toLocaleString("fa-IR")})`}</Button>
        )}
      </div>
      {needs.length === 0 ? (
        <p className="text-caption text-muted-foreground">هنوز چیزی نگفته‌اید. بگویید دنبال چه هستید؛ نیازهایتان اینجا جمع می‌شود.</p>
      ) : open && (
        <>
          <ul className="flex flex-wrap gap-2">
            {needs.map((n) => (
              <li key={n.key + n.value} className="flex items-center gap-1 rounded-full border bg-background py-1 ps-3 pe-1 text-caption">
                <span className="text-muted-foreground">{n.label}:</span> {n.value}
                <button className="rounded-full p-1 hover:bg-muted disabled:opacity-50" disabled={disabled} aria-label={`حذف ${n.label}`} onClick={() => onRemove(n.key)}>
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
              placeholder="بودجه تازه (میلیون تومان)"
              aria-label="بودجه تازه به میلیون تومان"
              className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-caption"
            />
            <Button size="sm" variant="outline" disabled={disabled || !budget} onClick={submitBudget}>اعمال</Button>
          </div>
          <Button size="sm" variant="ghost" className="w-fit" disabled={disabled} onClick={onReset}>شروع دوباره</Button>
        </>
      )}
    </section>
  );
}
