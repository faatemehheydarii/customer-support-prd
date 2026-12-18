import type { Item } from "./services";

export type RowKey = "phone" | "case" | "glass" | "buds";
export type BundleRow = { key: RowKey; label: string; item: Item | null; tag: "زنده" | "نمونه" | "تخمین" };
export type BundleAnswer = {
  kind: "bundle"; chips: string[]; title: string; budget: number; includesSale: boolean;
  sale?: { title: string; price: number; tag: "زنده" | "نمونه" | "تخمین"; n?: number };
  rows: BundleRow[]; total: number; left: number; reason: string; note?: string; next: string[];
};

/** Rows saved in the conversation text, so a follow-up can change one row and keep the rest. */
export function bundleText(a: BundleAnswer) {
  const row = (r: BundleRow) => `${r.key}=${r.item ? `${r.item.title.replace(/[|=¦]/g, " ").slice(0, 90)}|${r.item.price}|${r.item.source}|${r.item.url ?? ""}` : "-"}`;
  return `[bundle] budget=${a.budget} ¦ sale=${a.sale?.price ?? 0}|${a.sale?.title ?? ""} ¦ inc=${a.includesSale ? 1 : 0} ¦ ${a.rows.map(row).join(" ¦ ")} ¦ pri=${a.chips[1] ?? ""}`;
}
