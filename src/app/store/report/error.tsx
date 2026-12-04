"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function StoreReportError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[store.report] failed to load report", error.digest ?? error.name);
  }, [error]);

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-destructive/50 bg-destructive/5 p-6">
      <h1 className="text-title font-semibold">گزارش بارگذاری نشد.</h1>
      <p className="text-body">داده‌های ناقص نمایش داده نمی‌شوند. دوباره تلاش کنید.</p>
      <Button type="button" onClick={reset}>تلاش دوباره</Button>
    </div>
  );
}
