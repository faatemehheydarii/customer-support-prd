"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { setAssistantPausedAction } from "@/app/admin/assistant-actions";
import { faDateTime } from "@/lib/format";

// R0-a status + W4 confirm (PRD-05b; US-07-05 texts).
export function AssistantPauseControl({ paused, since, by }: { paused: boolean; since: string | null; by: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const toggle = () =>
    start(async () => {
      const r = await setAssistantPausedAction(!paused);
      if (!r.ok) return void toast.error(r.error);
      toast.success(paused ? "پاسخ خودکار فعال شد." : "پاسخ خودکار متوقف شد.");
      router.refresh();
    });
  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto">
      {paused && (
        <div role="status" className="rounded-md border border-warning bg-warning-subtle px-4 py-2 text-body text-warning">
          پاسخ خودکار متوقف است{since ? ` — از ${faDateTime(since)}` : ""}{by ? ` توسط ${by}` : ""}.
        </div>
      )}
      <div className="flex items-center justify-between gap-3 sm:justify-start">
        <span className="text-label">پاسخ خودکار: {paused ? "متوقف" : "فعال"}</span>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant={paused ? "default" : "outline"} disabled={pending}>
              {paused ? "فعال‌سازی پاسخ خودکار" : "توقف پاسخ خودکار"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{paused ? "فعال‌سازی پاسخ خودکار" : "توقف پاسخ خودکار"}</AlertDialogTitle>
              <AlertDialogDescription>
                {paused
                  ? "دستیار دوباره به پیام‌های تازه پاسخ می‌دهد. گفت‌وگوهایی که در صف‌اند در صف می‌مانند."
                  : "پاسخ خودکار برای همه گفت‌وگوهای فروشگاه متوقف می‌شود و پیام‌های تازه مستقیم به صف می‌آیند. ادامه می‌دهید؟"}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>انصراف</AlertDialogCancel>
              <AlertDialogAction onClick={toggle}>{paused ? "فعال‌سازی" : "توقف پاسخ خودکار"}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
