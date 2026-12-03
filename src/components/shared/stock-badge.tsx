import { Badge } from "@/components/ui/badge";
import type { StockResult } from "@/contracts/enums";

const MAP: Record<StockResult, { label: string; variant: "success" | "neutral" | "warning" }> = {
  in_stock: { label: "موجود", variant: "success" },
  out_of_stock: { label: "ناموجود", variant: "neutral" },
  unknown: { label: "نامشخص", variant: "warning" },
  conflicting: { label: "نامشخص", variant: "warning" },
};

export function StockBadge({ result }: { result: StockResult }) {
  const s = MAP[result];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
