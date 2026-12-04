"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { closeWithoutFixAction, saveInventoryAction } from "@/app/store/inventory-actions";

type Avail = "in_stock" | "out_of_stock";
type Props = {
  variantId: string;
  current: { availability: Avail | null; quantity: number | null; version: number } | null;
  draft: { availability: Avail | null; quantity: number | null } | null;
  openCaseId: string | null;
};

// SCR-21 R4: «این داده هنوز درست است؟» → re-confirm, or correct (status + optional quantity) with
// «تأیید» / «ذخیره پیش‌نویس»; «بستن بدون اصلاح» with a reason when a case is open (US-05-02).
export function InventoryForm({ variantId, current, draft, openCaseId }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [mode, setMode] = useState<"ask" | "fix">(current?.availability ? "ask" : "fix");
  const [availability, setAvailability] = useState<Avail>(draft?.availability ?? current?.availability ?? "in_stock");
  const [quantity, setQuantity] = useState(draft?.quantity?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      setError(null);
      const r = await fn();
      if (!r.ok) return setError(r.error ?? "ذخیره نشد.");
      toast.success(success);
      router.refresh();
    });

  const q = quantity.trim() === "" ? null : Number(quantity.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))));

  return (
    <Card>
      <CardHeader><CardTitle className="text-title">اصلاح موجودی</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        {mode === "ask" && current?.availability && (
          <div className="flex flex-col gap-2">
            <span className="text-label">این داده هنوز درست است؟</span>
            <div className="flex flex-wrap gap-2">
              <Button disabled={pending} onClick={() => run(() => saveInventoryAction(variantId, current.availability!, current.quantity, true, current.version), "تأیید شد. دستیار از همین حالا از این داده استفاده می‌کند.")}>
                بله، هنوز درست است
              </Button>
              <Button variant="outline" disabled={pending} onClick={() => setMode("fix")}>نه، باید اصلاح شود</Button>
            </div>
          </div>
        )}

        {mode === "fix" && (
          <div className="flex flex-col gap-4">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-label">وضعیت</legend>
              <div className="flex gap-2">
                {(["in_stock", "out_of_stock"] as const).map((a) => (
                  <Button key={a} type="button" size="sm" variant={availability === a ? "default" : "outline"} onClick={() => setAvailability(a)}>
                    {a === "in_stock" ? "موجود" : "ناموجود"}
                  </Button>
                ))}
              </div>
            </fieldset>
            <div className="flex max-w-48 flex-col gap-1.5">
              <Label htmlFor="qty">تعداد (اختیاری)</Label>
              <Input id="qty" inputMode="numeric" value={quantity} onChange={(e) => setQuantity(e.target.value)} aria-invalid={!!error} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button disabled={pending} onClick={() => run(() => saveInventoryAction(variantId, availability, q, true, current?.version ?? null), "تأیید شد. دستیار از همین حالا از این داده استفاده می‌کند.")}>تأیید</Button>
              <Button variant="outline" disabled={pending} onClick={() => run(() => saveInventoryAction(variantId, availability, q, false, current?.version ?? null), "پیش‌نویس ذخیره شد.")}>ذخیره پیش‌نویس</Button>
              {current?.availability && <Button variant="ghost" disabled={pending} onClick={() => setMode("ask")}>انصراف</Button>}
            </div>
          </div>
        )}

        {error && <p role="alert" className="text-body text-destructive">{error}</p>}

        {openCaseId && (
          <div className="mt-2 flex flex-col gap-2 border-t pt-4">
            <Label htmlFor="reason">بستن بدون اصلاح</Label>
            <Textarea id="reason" placeholder="دلیل؛ مثلاً «این گونه دیگر فروخته نمی‌شود»" value={reason} onChange={(e) => setReason(e.target.value)} />
            <Button variant="outline" className="w-fit" disabled={pending || !reason.trim()} onClick={() => run(() => closeWithoutFixAction(variantId, openCaseId, reason), "مورد بسته شد.")}>
              بستن بدون اصلاح
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
