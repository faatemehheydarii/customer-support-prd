// EP-02: stock outcome from the active approved record and the freshness threshold (DEC-310).
// «موجود» / «ناموجود» only with a record newer than the threshold; otherwise unknown + a discrepancy.
export type StockRecord = { availability: "in_stock" | "out_of_stock" | null; verifiedAt: Date | null } | null;
export type StockOutcome =
  | { result: "in_stock" | "out_of_stock"; verifiedAt: Date }
  | { result: "unknown"; discrepancy: "threshold_unset" | "no_source" | "invalid_verified_at" | "stale" };

export function stockOutcome(rec: StockRecord, thresholdMinutes: number | null, now: Date): StockOutcome {
  if (thresholdMinutes == null) return { result: "unknown", discrepancy: "threshold_unset" };
  if (!rec || !rec.availability) return { result: "unknown", discrepancy: "no_source" };
  if (!rec.verifiedAt || rec.verifiedAt.getTime() > now.getTime() + 60_000) return { result: "unknown", discrepancy: "invalid_verified_at" };
  if (now.getTime() - rec.verifiedAt.getTime() > thresholdMinutes * 60_000) return { result: "unknown", discrepancy: "stale" };
  return { result: rec.availability, verifiedAt: rec.verifiedAt };
}
