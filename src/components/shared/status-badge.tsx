import { Badge } from "@/components/ui/badge";
import type { ConversationState } from "@/contracts/enums";

// Admin panel labels (DEC-337): S1/S2 «منتظر مشتری», S3 «نیازمند رسیدگی», S4 «در حال رسیدگی», S5/S6 «حل‌شده».
const MAP: Record<ConversationState, { label: string; variant: "info" | "warning" | "owner" | "success" | "neutral" }> = {
  S1: { label: "منتظر مشتری", variant: "info" },
  S2: { label: "منتظر مشتری", variant: "info" },
  S3: { label: "نیازمند رسیدگی", variant: "warning" },
  S4: { label: "در حال رسیدگی", variant: "owner" },
  S5: { label: "حل‌شده", variant: "success" },
  S6: { label: "حل‌شده", variant: "neutral" },
};

export function StatusBadge({ state }: { state: ConversationState }) {
  const s = MAP[state];
  return (
    <span className="inline-flex items-center gap-1">
      <Badge variant={s.variant}>{s.label}</Badge>
      {state === "S6" && <Badge variant="outline">بدون تأیید</Badge>}
    </span>
  );
}
