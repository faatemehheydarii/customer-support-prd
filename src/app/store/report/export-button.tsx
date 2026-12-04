"use client";

import { useState } from "react";
import { DownloadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ReportExportButton({ from, to }: { from: string; to: string }) {
  const [pending, setPending] = useState(false);

  async function download() {
    setPending(true);
    try {
      const response = await fetch(`/api/store/report/csv?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
      if (!response.ok) throw new Error("report_export_failed");
      const blob = await response.blob();
      if (blob.size === 0) throw new Error("empty_report_file");
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `store-report-${from}-${to}.csv`;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("فایل گزارش دریافت شد.");
    } catch {
      toast.error("استخراج CSV انجام نشد؛ دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Button type="button" onClick={download} disabled={pending}>
      <DownloadIcon aria-hidden />
      {pending ? "در حال استخراج…" : "استخراج CSV"}
    </Button>
  );
}
