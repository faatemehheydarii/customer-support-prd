"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { changeStorePassword } from "@/app/store/change-password/actions";

type Field = "currentPassword" | "newPassword" | "confirmPassword";
const FIELDS: [Field, string, string][] = [
  ["currentPassword", "رمز فعلی", "current-password"],
  ["newPassword", "رمز تازه", "new-password"],
  ["confirmPassword", "تکرار رمز تازه", "new-password"],
];

// W5: change own password. With a temporary password (required) there is no «انصراف», only «خروج».
export function StorePasswordForm({ next, required }: { next: string; required: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [values, setValues] = useState<Record<Field, string>>({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      setErrors({});
      setFormError("");
      const r = await changeStorePassword(values);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        setFormError(r.formError ?? "");
        return;
      }
      toast.success("رمز عبور تغییر کرد.");
      router.replace(next);
      router.refresh();
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>تغییر رمز</CardTitle>
        {required && <CardDescription>برای ادامه، رمز موقت را با رمز تازه‌ی خودتان عوض کنید.</CardDescription>}
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          {formError && <Alert variant="destructive" aria-live="polite">{formError}</Alert>}
          {FIELDS.map(([field, label, auto]) => (
            <label key={field} className="flex flex-col gap-1.5 text-label">
              {label}
              <Input
                type="password"
                dir="ltr"
                autoComplete={auto}
                required
                value={values[field]}
                aria-invalid={Boolean(errors[field])}
                onChange={(e) => {
                  setValues((v) => ({ ...v, [field]: e.target.value }));
                  setErrors((x) => ({ ...x, [field]: undefined }));
                }}
              />
              {errors[field] && <span className="text-caption text-destructive">{errors[field]}</span>}
            </label>
          ))}
          <span className="text-caption text-muted-foreground">رمز تازه دست‌کم ۸ نویسه باشد.</span>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending}>تغییر رمز</Button>
            {required ? (
              <SignOutButton panel="store" className="text-label text-primary" />
            ) : (
              <Button asChild variant="outline"><Link href={next}>انصراف</Link></Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
