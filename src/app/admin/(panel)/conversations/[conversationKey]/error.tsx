"use client";

import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function ConversationError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin.conversation] failed to load detail", error.name);
  }, [error]);

  return (
    <Alert variant="destructive" className="items-center">
      <span className="flex-1">مکالمه بارگذاری نشد. دوباره تلاش کنید.</span>
      <Button type="button" variant="outline" onClick={reset}>تلاش دوباره</Button>
    </Alert>
  );
}
