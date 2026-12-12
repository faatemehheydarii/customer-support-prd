"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CopyIcon, RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { saveBranchAction, savePoliciesAction, saveWidgetAction, syncNowAction, type V3Result } from "@/app/store/v3-actions";

// v3 store panel forms (PRD-05c §5c.v3). Success toasts only after the server says ok.

function useSave() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<V3Result>, ok: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(`ذخیره نشد؛ ${r.error}`);
      toast.success(ok);
      after?.();
      router.refresh();
    });
  return { pending, run };
}

export function SyncNowButton() {
  const { pending, run } = useSave();
  return (
    <Button disabled={pending} onClick={() => run(syncNowAction, "همگام‌سازی انجام شد.")}>
      <RefreshCwIcon className={pending ? "animate-spin" : ""} />
      همگام‌سازی اکنون
    </Button>
  );
}

type Branch = { id: string; name: string; city: string; address: string; hours: string; mapUrl: string; active: boolean };
const emptyBranch = { name: "", city: "", address: "", hours: "", mapUrl: "", active: true };

export function BranchesEditor({ branches, canEdit }: { branches: Branch[]; canEdit: boolean }) {
  const { pending, run } = useSave();
  const [edit, setEdit] = useState<{ id: string | null; v: typeof emptyBranch } | null>(null);
  const set = (k: keyof typeof emptyBranch, v: string | boolean) => setEdit((e) => (e ? { ...e, v: { ...e.v, [k]: v } } : e));
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>شعبه‌های حضوری</CardTitle>
        {canEdit && !edit && <Button size="sm" variant="outline" onClick={() => setEdit({ id: null, v: emptyBranch })}>افزودن شعبه</Button>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-caption text-muted-foreground">دستیار فقط وقتی مشتری بپرسد آدرس شعبه را می‌گوید و موجودی شعبه را اعلام نمی‌کند.</p>
        <ul className="flex flex-col divide-y">
          {branches.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="text-body"><b>{b.name}</b> — {b.city}، {b.address} <span className="text-caption text-muted-foreground">({b.hours}){b.active ? "" : " · غیرفعال"}</span></span>
              {canEdit && <Button size="sm" variant="ghost" onClick={() => setEdit({ id: b.id, v: { name: b.name, city: b.city, address: b.address, hours: b.hours, mapUrl: b.mapUrl, active: b.active } })}>ویرایش</Button>}
            </li>
          ))}
          {!branches.length && <li className="py-2 text-caption text-muted-foreground">شعبه حضوری ثبت نشده است.</li>}
        </ul>
        {edit && (
          <div className="grid gap-3 rounded-md border p-3 sm:grid-cols-2">
            {([["name", "نام شعبه"], ["city", "شهر"], ["hours", "ساعت کار"], ["mapUrl", "پیوند نقشه (اختیاری)"]] as const).map(([k, label]) => (
              <div key={k} className="flex flex-col gap-1.5">
                <Label htmlFor={`b-${k}`}>{label}</Label>
                <Input id={`b-${k}`} dir={k === "mapUrl" ? "ltr" : undefined} value={edit.v[k]} onChange={(e) => set(k, e.target.value)} />
              </div>
            ))}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="b-address">نشانی</Label>
              <Textarea id="b-address" rows={2} value={edit.v.address} onChange={(e) => set("address", e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-body"><Switch checked={edit.v.active} onCheckedChange={(v) => set("active", v)} />فعال</label>
            <div className="flex gap-2 sm:col-span-2">
              <Button disabled={pending} onClick={() => run(() => saveBranchAction(edit.id, edit.v), "شعبه ذخیره شد.", () => setEdit(null))}>ذخیره</Button>
              <Button variant="outline" onClick={() => setEdit(null)}>انصراف</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

type Policies = { shipping: string; returns: string; payment: string; supportHours: string };

export function PoliciesForm({ value, canEdit }: { value: Policies; canEdit: boolean }) {
  const { pending, run } = useSave();
  const [v, setV] = useState(value);
  const fields = [["shipping", "ارسال"], ["returns", "مرجوعی"], ["payment", "پرداخت"]] as const;
  return (
    <Card>
      <CardHeader><CardTitle>سیاست‌های فروشگاه</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-caption text-muted-foreground">دستیار فقط از همین متن‌ها درباره ارسال، مرجوعی و پرداخت فروشگاه شما پاسخ می‌دهد.</p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="p-hours">ساعت پاسخ‌گویی</Label>
          <Input id="p-hours" value={v.supportHours} disabled={!canEdit} onChange={(e) => setV({ ...v, supportHours: e.target.value })} />
        </div>
        {fields.map(([k, label]) => (
          <div key={k} className="flex flex-col gap-1.5">
            <Label htmlFor={`p-${k}`}>{label}</Label>
            <Textarea id={`p-${k}`} rows={2} maxLength={600} value={v[k]} disabled={!canEdit} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </div>
        ))}
        {canEdit && <Button className="w-fit" disabled={pending} onClick={() => run(() => savePoliciesAction(v), "سیاست‌ها ذخیره شد.")}>ذخیره</Button>}
      </CardContent>
    </Card>
  );
}

type Widget = { enabled: boolean; domains: string[]; welcome: string; freshnessMinutes: number; key: string; origin: string };

export function WidgetForm({ value, canEdit }: { value: Widget; canEdit: boolean }) {
  const { pending, run } = useSave();
  const [v, setV] = useState({ enabled: value.enabled, domains: value.domains.join("\n"), welcome: value.welcome, freshness: String(value.freshnessMinutes) });
  const code = `<script src="${value.origin}/widget.js" data-key="${value.key}" defer></script>`;
  const save = () =>
    saveWidgetAction({
      enabled: v.enabled,
      domains: v.domains.split(/[\s,،]+/).map((d) => d.trim()).filter(Boolean),
      welcome: v.welcome,
      freshnessMinutes: Number(v.freshness.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))),
    });
  return (
    <Card>
      <CardHeader><CardTitle>ویجت دستیار روی سایت شما</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label className="flex items-center gap-2 text-body"><Switch checked={v.enabled} disabled={!canEdit} onCheckedChange={(x) => setV({ ...v, enabled: x })} />ویجت روشن است</label>
        <div className="flex flex-col gap-1.5">
          <Label>کد نصب (پیش از بسته‌شدن body سایت)</Label>
          <div className="flex items-start gap-2">
            <code dir="ltr" className="flex-1 break-all rounded-md bg-muted p-3 text-caption">{code}</code>
            <Button size="icon" variant="outline" aria-label="کپی کد" onClick={() => navigator.clipboard.writeText(code).then(() => toast.success("کد کپی شد."))}><CopyIcon /></Button>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="w-domains">دامنه‌های مجاز (هر خط یکی)</Label>
          <Textarea id="w-domains" dir="ltr" rows={3} value={v.domains} disabled={!canEdit} onChange={(e) => setV({ ...v, domains: e.target.value })} />
          <span className="text-caption text-muted-foreground">ویجت فقط روی این دامنه‌ها باز می‌شود و فقط محصولات فروشگاه شما را نشان می‌دهد.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="w-welcome">پیام خوشامد</Label>
          <Textarea id="w-welcome" rows={2} maxLength={300} value={v.welcome} disabled={!canEdit} onChange={(e) => setV({ ...v, welcome: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="w-fresh">آستانه تازگی داده (دقیقه، ۶۰ تا ۲۴۰)</Label>
          <Input id="w-fresh" inputMode="numeric" className="w-32" value={v.freshness} disabled={!canEdit} onChange={(e) => setV({ ...v, freshness: e.target.value })} />
          <span className="text-caption text-muted-foreground">اگر قیمت و موجودی دیرتر از این به‌روز شده باشد، دستیار موجودی را «نامشخص» می‌گوید.</span>
        </div>
        {canEdit && <Button className="w-fit" disabled={pending} onClick={() => run(save, "تنظیمات ویجت ذخیره شد.")}>ذخیره</Button>}
      </CardContent>
    </Card>
  );
}
