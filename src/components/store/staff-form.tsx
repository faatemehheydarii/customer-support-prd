"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { faDate } from "@/lib/format";
import { saveStaffAction } from "@/app/store/users/actions";
import { CATEGORY_INFO, type Category, type Level, type StaffRow } from "./staff-types";

// SCR-27: add or edit a staff account (US-05-05, DEC-317). Temporary password is shown once to
// the manager, who passes it on; the person changes it at the first sign-in (ENV-34a).

function newPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

export function StaffForm({ staff }: { staff: StaffRow | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [firstName, setFirstName] = useState(staff?.firstName ?? "");
  const [lastName, setLastName] = useState(staff?.lastName ?? "");
  const [username, setUsername] = useState(staff?.username ?? "");
  const [tempPassword, setTempPassword] = useState("");
  const [isActive, setIsActive] = useState(staff?.isActive ?? true);
  const [perms, setPerms] = useState<Record<Category, Level>>(() =>
    Object.fromEntries(CATEGORY_INFO.map((c) => [c.key, staff?.permissions[c.key] ?? "view"])) as Record<Category, Level>,
  );
  const [errors, setErrors] = useState<Partial<Record<"firstName" | "lastName" | "username" | "tempPassword" | "form", string>>>({});
  const dirty = useRef(false);
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);
  const touch = () => {
    dirty.current = true;
    setErrors({});
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const local: typeof errors = {};
    if (!firstName.trim()) local.firstName = "نام را بنویسید.";
    if (!lastName.trim()) local.lastName = "نام خانوادگی را بنویسید.";
    if (!staff && !username.trim()) local.username = "نام کاربری را بنویسید.";
    if (!staff && !tempPassword) local.tempPassword = "رمز موقت بسازید.";
    if (tempPassword && tempPassword.length < 8) local.tempPassword = "رمز موقت دست‌کم ۸ نویسه باشد.";
    if (Object.keys(local).length) return setErrors(local);
    start(async () => {
      const r = await saveStaffAction(staff?.id ?? null, { firstName, lastName, username, tempPassword, isActive, permissions: perms });
      if (!r.ok) {
        const field = r.error.includes("نام کاربری") ? "username" : r.error.includes("رمز") ? "tempPassword" : "form";
        setErrors({ [field]: r.error });
        return void toast.error(`ذخیره نشد؛ ${r.error}`);
      }
      dirty.current = false;
      toast.success("اطلاعات کارمند ذخیره شد.");
      router.push("/store/users");
      router.refresh();
    });
  };

  const err = (k: keyof typeof errors) => (errors[k] ? <span className="text-caption text-destructive">{errors[k]}</span> : null);
  const title = staff ? `ویرایش کارمند · ${`${staff.firstName ?? ""} ${staff.lastName ?? ""}`.trim()}` : "افزودن کارمند";

  return (
    <form onSubmit={submit} className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/store/users" className="flex items-center gap-1 text-label text-muted-foreground hover:font-bold">
          <ArrowRightIcon className="size-4" />
          بازگشت به «کاربران و مجوزها»
        </Link>
        <h1 className="text-display font-bold">{title}</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>اطلاعات حساب</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="firstName">نام *</Label>
            <Input id="firstName" value={firstName} aria-invalid={Boolean(errors.firstName)} onChange={(e) => (setFirstName(e.target.value), touch())} />
            {err("firstName")}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lastName">نام خانوادگی *</Label>
            <Input id="lastName" value={lastName} aria-invalid={Boolean(errors.lastName)} onChange={(e) => (setLastName(e.target.value), touch())} />
            {err("lastName")}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="username">نام کاربری *</Label>
            <Input id="username" dir="ltr" value={username} disabled={Boolean(staff)} aria-invalid={Boolean(errors.username)} onChange={(e) => (setUsername(e.target.value), touch())} />
            {err("username") ?? <span className="text-caption text-muted-foreground">حروف کوچک انگلیسی، عدد، نقطه یا خط تیره؛ بعداً عوض نمی‌شود.</span>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tempPassword">{staff ? "رمز موقت تازه (اختیاری)" : "رمز موقت *"}</Label>
            <div className="flex gap-2">
              <Input id="tempPassword" dir="ltr" value={tempPassword} autoComplete="off" aria-invalid={Boolean(errors.tempPassword)} onChange={(e) => (setTempPassword(e.target.value), touch())} />
              <Button type="button" variant="outline" onClick={() => (setTempPassword(newPassword()), touch())}>ساخت رمز تازه</Button>
            </div>
            {err("tempPassword") ?? <span className="text-caption text-muted-foreground">این رمز را به کارمند بدهید؛ کارمند در نخستین ورود رمز را عوض می‌کند.</span>}
          </div>
          <div className="flex items-start justify-between gap-4 sm:col-span-2">
            <div className="flex flex-col gap-0.5">
              <span className="text-label">حساب فعال</span>
              <span className="text-caption text-muted-foreground">با غیرفعال‌کردن، کارمند از پنل خارج می‌شود و دیگر نمی‌تواند وارد شود. حساب پاک نمی‌شود.</span>
            </div>
            <Switch checked={isActive} aria-label="حساب فعال" onCheckedChange={(on) => (setIsActive(on), touch())} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>دسترسی‌ها</CardTitle></CardHeader>
        <CardContent className="flex flex-col divide-y">
          {CATEGORY_INFO.map((c) => {
            const last = staff?.permissionChanges[c.key];
            return (
              <div key={c.key} className="flex flex-wrap items-center justify-between gap-4 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-label">{c.label}</span>
                  <span className="text-caption text-muted-foreground">{c.help}</span>
                  {last && <span className="text-caption text-muted-foreground">آخرین تغییر: {last.by} · {faDate(last.at)}</span>}
                </div>
                <RadioGroup value={perms[c.key]} className="flex gap-5" aria-label={c.label} onValueChange={(v) => (setPerms((p) => ({ ...p, [c.key]: v as Level })), touch())}>
                  <label className="flex items-center gap-2 text-body"><RadioGroupItem value="view" />فقط دیدن</label>
                  <label className="flex items-center gap-2 text-body"><RadioGroupItem value="edit" />ویرایش</label>
                </RadioGroup>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {err("form")}
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>ذخیره</Button>
        <Button asChild variant="outline"><Link href="/store/users">انصراف</Link></Button>
      </div>
    </form>
  );
}
