"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { partnerRequestAction } from "@/app/landing-actions";

const FIELDS = [
  ["name", "نام شما", true],
  ["storeName", "نام فروشگاه", true],
  ["city", "شهر", false],
  ["contact", "تلفن یا ایمیل", true],
] as const;

/** L5 «درخواست همکاری» form (PRD-05d). Requests show in the admin panel. */
export function PartnerForm() {
  const [v, setV] = useState({ name: "", storeName: "", city: "", contact: "", message: "" });
  const [state, setState] = useState<{ ok?: boolean; error?: string }>({});
  const [pending, start] = useTransition();
  if (state.ok) return <p role="status" className="rounded-xl bg-success-subtle p-4 text-body text-success">درخواست شما ثبت شد. همکاران ما به‌زودی تماس می‌گیرند.</p>;
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => { e.preventDefault(); start(async () => setState(await partnerRequestAction(v))); }}
    >
      {FIELDS.map(([k, label, req]) => (
        <div key={k} className="flex flex-col gap-1.5">
          <Label htmlFor={`pr-${k}`}>{label}{req ? "" : " (اختیاری)"}</Label>
          <Input id={`pr-${k}`} required={req} dir={k === "contact" ? "auto" : undefined} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
        </div>
      ))}
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="pr-message">پیام (اختیاری)</Label>
        <Textarea id="pr-message" rows={3} maxLength={1000} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} />
      </div>
      {state.error && <p role="alert" className="text-caption text-destructive sm:col-span-2">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">ارسال درخواست همکاری</Button>
    </form>
  );
}
