"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { safeNext, type Panel } from "@/lib/panels";

// PRD-07 §7.6.4 texts. One general error for every failure (ENV-39).
export function LoginForm({ panel }: { panel: Panel }) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(params.get("expired") ? "نشست شما به پایان رسید. دوباره وارد شوید." : null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await authClient.signIn.username({
      username: String(form.get("username") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (error) return setError("نام کاربری یا رمز عبور درست نیست.");
    router.replace(safeNext(params.get("next"), panel));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="username">نام کاربری</Label>
        <Input id="username" name="username" autoComplete="username" dir="ltr" required autoFocus />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">رمز عبور</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" dir="ltr" required />
      </div>
      {error && <p role="alert" className="text-body text-destructive">{error}</p>}
      <Button type="submit" disabled={busy}>ورود</Button>
      <p className="text-caption text-muted-foreground">برای دریافت حساب یا رمز تازه با تیم محصول تماس بگیرید.</p>
    </form>
  );
}
