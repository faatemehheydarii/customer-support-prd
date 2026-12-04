import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listDiscrepancies } from "@/server/store/inventory";
import { DISCREPANCY_TYPES, STOCK_RESULTS } from "@/contracts/enums";
import { faMinutesAgo, faNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const GUIDE: Record<keyof typeof DISCREPANCY_TYPES, string> = {
  stale: "دوباره تأیید یا اصلاح کنید",
  no_source: "موجودی را ثبت کنید",
  conflicting: "رکورد درست را انتخاب کنید",
  invalid_verified_at: "دوباره تأیید کنید",
  threshold_unset: "آستانه را در تنظیمات تعیین کنید",
};

// SCR-20 (PRD-05c §5c.2, US-05-01). Access is checked by src/proxy.ts; actions on SCR-21.
export default async function StoreInventoryPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "closed" ? "closed" : "open";
  const [rows, openRows] = await Promise.all([listDiscrepancies(tab), tab === "open" ? null : listDiscrepancies("open")]);
  const openCount = (openRows ?? rows).length;
  return (
    <div>
      <PageHeader title="موجودی‌هایی که دستیار نتوانست قطعی جواب بدهد" description="دستیار درباره این محصولات به مشتری جواب قطعی نداده است؛ داده را تأیید یا اصلاح کنید تا دوباره جواب بدهد." />
      <div className="mb-4 flex items-center gap-2">
        {(["open", "closed"] as const).map((t) => (
          <Link key={t} href={t === "open" ? "/store" : "/store?tab=closed"} className={cn("rounded-full border px-4 py-1.5 text-label", tab === t ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
            {t === "open" ? `باز (${faNumber(openCount)})` : "بسته"}
          </Link>
        ))}
        {tab === "open" && <span className="ms-auto text-caption text-muted-foreground">{faNumber(openCount)} مورد منتظر بررسی</span>}
      </div>
      {rows.length === 0 ? (
        <EmptyState title={tab === "open" ? "موردی منتظر بررسی نیست؛ دستیار برای همه موجودی‌ها داده معتبر دارد." : "هنوز موردی بسته نشده است."} />
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>گونه</TableHead>
                <TableHead>نوع</TableHead>
                <TableHead>مشتری‌هایی که پرسیدند</TableHead>
                <TableHead>آخرین پرسش</TableHead>
                <TableHead>داده فعلی</TableHead>
                <TableHead>وضعیت</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} className="cursor-pointer">
                  <TableCell className="font-medium">
                    <Link href={`/store/inventory/${r.variantId}`} className="text-primary hover:underline">{r.variant}</Link>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="outline" className="w-fit">{DISCREPANCY_TYPES[r.type]}</Badge>
                      <span className="text-caption text-muted-foreground">{GUIDE[r.type]}</span>
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">{faNumber(r.customersAsked)}</TableCell>
                  <TableCell>{faMinutesAgo(r.lastAskedAt)}</TableCell>
                  <TableCell className="text-caption">
                    {r.current ? (
                      <>
                        {r.current.availability ? STOCK_RESULTS[r.current.availability] : "—"}
                        {r.current.quantity != null && ` · ${faNumber(r.current.quantity)} عدد`}
                        <br />
                        <span className="text-muted-foreground">تأیید: {r.current.verifiedAt ? faMinutesAgo(r.current.verifiedAt) : "—"} · نسخه {faNumber(r.current.version)}</span>
                      </>
                    ) : (
                      "موجودی ثبت نشده"
                    )}
                  </TableCell>
                  <TableCell className="text-caption">{r.status === "open" ? "باز" : `${r.closeMethod === "corrected" ? "اصلاح شد" : r.closeMethod === "closed_without_fix" ? "بستن بدون اصلاح" : "بسته"} · ${r.closedAt ? faMinutesAgo(r.closedAt) : ""}`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
