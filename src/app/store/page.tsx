import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SyncNowButton } from "@/components/store/v3-forms";
import { requireStoreRole } from "@/server/auth/guards";
import { dataStatus } from "@/server/store/v3";
import { faDateTime, faMinutesAgo, faNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUS = { success: ["موفق", "success"], partial: ["بخشی", "warning"], failed: ["شکست", "danger"] } as const;
const SOURCE: Record<string, string> = { mock: "داده نمونه (شبیه‌سازی ساعتی)", csv: "فایل CSV", api: "API" };

// SCR-20 v3 «وضعیت داده» (PRD-05c §5c.v3; EP-09 US-09-03).
export default async function DataStatusPage() {
  const user = await requireStoreRole();
  const s = user.storeId ? await dataStatus(user.storeId) : null;
  if (!s) return <p className="text-body">حساب شما به فروشگاهی وصل نیست.</p>;
  const last = s.runs[0];
  const items = [
    ["همه پیشنهادهای فروش", s.counts.total, "/store/offers"],
    ["قدیمی (موجودی نامشخص)", s.counts.stale, "/store/offers?filter=stale"],
    ["ناموجود", s.counts.outOfStock, "/store/offers?filter=out_of_stock"],
    ["لینک خراب", s.counts.broken, "/store/offers"],
  ] as const;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="وضعیت داده" description={`منبع داده: ${SOURCE[s.sourceType] ?? s.sourceType} · به‌روزرسانی هر ساعت · آستانه تازگی ${faNumber(s.freshnessMinutes)} دقیقه`} actions={<SyncNowButton />} />
      {last?.status === "failed" && (
        <p className="rounded-md bg-danger-subtle px-4 py-3 text-body">آخرین همگام‌سازی شکست خورد ({last.error ?? "خطای منبع"}). تا همگام‌سازی موفق بعدی، دستیار موجودی محصولات شما را «نامشخص» اعلام می‌کند.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([label, n, href]) => (
          <Link key={label} href={href}>
            <Card className="h-full hover:border-primary">
              <CardContent className="flex flex-col gap-1 py-4">
                <span className="text-display font-bold">{faNumber(n)}</span>
                <span className="text-caption text-muted-foreground">{label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>همگام‌سازی‌های اخیر</CardTitle></CardHeader>
        <CardContent>
          <ul className="flex flex-col divide-y">
            {s.runs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body">
                <span>{faDateTime(r.startedAt)} <span className="text-caption text-muted-foreground">({faMinutesAgo(r.startedAt)})</span></span>
                <span className="text-caption text-muted-foreground">{r.status === "failed" ? r.error : `${faNumber(r.updated)} ردیف به‌روز شد`}</span>
                <Badge variant={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge>
              </li>
            ))}
            {!s.runs.length && <li className="py-2 text-caption text-muted-foreground">هنوز همگام‌سازی نشده است.</li>}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
