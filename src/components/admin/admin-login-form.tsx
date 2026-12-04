"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { markAdminSessionActive, resetAdminSessionExpired, useAdminSessionExpired } from "./admin-session";
import { authClient } from "@/lib/auth-client";

export function AdminLoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState(false);
  const sessionExpired = useAdminSessionExpired();
  const [isPending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError(false);
    startTransition(async () => {
      try {
        const result = await authClient.signIn.username({ username, password });
        if (result.error) {
          setLoginError(true);
          return;
        }
        markAdminSessionActive();
        resetAdminSessionExpired();
        router.replace(nextPath);
        router.refresh();
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        setLoginError(true);
      }
    });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>ورود به پنل ادمین</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          {sessionExpired && (
            <Alert variant="info" aria-live="polite">
              نشست شما به پایان رسید. دوباره وارد شوید.
            </Alert>
          )}
          {loginError && (
            <Alert variant="destructive" aria-live="polite">
              نام کاربری یا رمز عبور درست نیست.
            </Alert>
          )}
          <label className="flex flex-col gap-1.5 text-label">
            نام کاربری
            <Input
              autoComplete="username"
              name="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-label">
            رمز عبور
            <Input
              autoComplete="current-password"
              name="password"
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <p className="text-caption text-muted-foreground">
            برای دریافت حساب یا رمز تازه با تیم محصول تماس بگیرید.
          </p>
          <Button className="w-full" type="submit" disabled={isPending}>
            ورود
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
