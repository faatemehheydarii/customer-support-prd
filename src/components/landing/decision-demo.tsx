import { AlertTriangleIcon, CheckIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// «مقایسه بر اساس خواسته‌های شما»: rows are the user's needs, not every spec (DEC — decision view). Static demo on the landing.
export type Fit = "yes" | "near" | "no";
export type DecisionRow = { need: string; cells: { value: string; fit: Fit }[] };

const ICON = { yes: CheckIcon, near: AlertTriangleIcon, no: MinusIcon };
const TONE = { yes: "bg-lime text-foreground", near: "bg-warning-subtle text-warning", no: "bg-sidebar-active text-sidebar-muted-foreground" };
const LABEL = { yes: "جور است", near: "نزدیک", no: "جور نیست" };

export function DecisionView({ products, rows, verdict }: { products: { name: string; imageUrl: string | null }[]; rows: DecisionRow[]; verdict: string }) {
  return (
    <div className="rounded-[28px] bg-foreground p-5 text-sidebar-foreground sm:p-7">
      <table className="w-full table-fixed border-separate border-spacing-y-2 text-body">
        <caption className="sr-only">مقایسه محصولات بر اساس خواسته‌های شما</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[34%] pb-2 text-start text-caption font-normal text-sidebar-muted-foreground">خواسته شما</th>
            {products.map((p) => (
              <th key={p.name} scope="col" className="pb-2 text-start align-bottom font-normal">
                <div className="flex flex-col gap-2">
                  <span className="flex size-16 items-center justify-center rounded-2xl bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
                    {p.imageUrl ? <img src={p.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
                  </span>
                  <span className="line-clamp-2 text-label">{p.name}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.need}>
              <th scope="row" className="rounded-s-2xl bg-ink-soft px-3 py-3 text-start font-normal">{r.need}</th>
              {r.cells.map((c, i) => {
                const Icon = ICON[c.fit];
                return (
                  <td key={i} className={cn("bg-ink-soft px-3 py-3", i === r.cells.length - 1 && "rounded-e-2xl")}>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full", TONE[c.fit])} title={LABEL[c.fit]}>
                        <Icon className="size-3.5" aria-hidden />
                        <span className="sr-only">{LABEL[c.fit]}</span>
                      </span>
                      {c.value}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {verdict && <p className="mt-4 border-t border-sidebar-active pt-4 text-body-lg">{verdict}</p>}
    </div>
  );
}
