"use client";
import { useSearchParams } from "next/navigation";
import { SignOutButton } from "./sign-out-button";

export function DeniedCard() {
  const panel = useSearchParams().get("panel") === "admin" ? "admin" : "store";
  return (
    <div className="w-full max-w-sm rounded-lg border bg-card p-6 text-center shadow-sm">
      <h1 className="mb-2 text-title font-semibold">دسترسی رد شد</h1>
      <p className="mb-6 text-body text-muted-foreground">حساب شما به این پنل دسترسی ندارد</p>
      <SignOutButton panel={panel} className="text-label text-primary" />
    </div>
  );
}
