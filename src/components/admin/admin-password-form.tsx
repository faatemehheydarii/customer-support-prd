"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { changeAdminPassword, type PasswordChangeResult } from "@/app/admin/actions";
import { AdminLogoutButton } from "./admin-logout-button";

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export function AdminPasswordForm({
  nextPath,
  requiredChange,
}: {
  nextPath: string;
  requiredChange: boolean;
}) {
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<PasswordField, string>>>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function setValue(field: PasswordField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
    setSuccess(false);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    if (values.newPassword.length < 8) {
      setFieldErrors({ newPassword: "رمز تازه دست‌کم ۸ نویسه باشد." });
      return;
    }
    if (values.newPassword !== values.confirmPassword) {
      setFieldErrors({ confirmPassword: "تکرار رمز با رمز تازه یکی نیست." });
      return;
    }

    startTransition(async () => {
      const result: PasswordChangeResult = await changeAdminPassword(values);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? "");
        return;
      }
      setSuccess(true);
    });
  }

  function fieldError(field: PasswordField) {
    const error = fieldErrors[field];
    return error ? <span className="text-caption text-destructive">{error}</span> : null;
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>تغییر رمز</CardTitle>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="space-y-4">
            <Alert variant="success" role="status">رمز عبور تغییر کرد.</Alert>
            <Button asChild>
              <Link href={nextPath}>ادامه</Link>
            </Button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={submit}>
            {formError && <Alert variant="destructive" aria-live="polite">{formError}</Alert>}
            <label className="flex flex-col gap-1.5 text-label">
              رمز فعلی
              <Input
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.currentPassword)}
                name="currentPassword"
                required
                type="password"
                value={values.currentPassword}
                onChange={(event) => setValue("currentPassword", event.target.value)}
              />
              {fieldError("currentPassword")}
            </label>
            <label className="flex flex-col gap-1.5 text-label">
              رمز تازه
              <Input
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.newPassword)}
                name="newPassword"
                required
                type="password"
                value={values.newPassword}
                onChange={(event) => setValue("newPassword", event.target.value)}
              />
              {fieldError("newPassword")}
            </label>
            <label className="flex flex-col gap-1.5 text-label">
              تکرار رمز تازه
              <Input
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                name="confirmPassword"
                required
                type="password"
                value={values.confirmPassword}
                onChange={(event) => setValue("confirmPassword", event.target.value)}
              />
              {fieldError("confirmPassword")}
            </label>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isPending}>تغییر رمز</Button>
              {!requiredChange && (
                <Button asChild variant="outline">
                  <Link href={nextPath}>انصراف</Link>
                </Button>
              )}
              {requiredChange && <AdminLogoutButton />}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
