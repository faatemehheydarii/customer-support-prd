import { redirect } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faNumber } from "@/lib/format";
import { AccessError, requireStoreManager } from "@/server/auth/guards";
import { report } from "@/server/store/report";
import { ReportExportButton } from "./export-button";
import { resolveReportRange } from "./date-range";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;
type ReportData = Awaited<ReturnType<typeof report>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function percent(value: number | null) {
  return value == null ? "نامعلوم" : `${faNumber(Math.round(value * 100))}٪`;
}

function duration(value: number | null) {
  return value == null ? "نامعلوم" : `${faNumber(Math.round(value / 100) / 10)} ثانیه`;
}

function Metric({ label, value, description }: { label: string; value: React.ReactNode; description?: string }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-label">{label}</CardTitle></CardHeader>
      <CardContent className="pt-3">
        <p className="text-display font-bold tabular-nums">{value}</p>
        {description && <p className="mt-2 text-caption text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
}

function MetricGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-title font-semibold">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

function MissingMetric({ label, reason }: { label: string; reason: string }) {
  return <Metric label={label} value={<span className="text-title font-semibold">نیازمند اتصال داده</span>} description={reason} />;
}

function ConversationTopics({ data }: { data: ReportData }) {
  if (!data.conversation.topTopics.length) return <p className="text-body text-muted-foreground">موضوعی برای این بازه ثبت نشده است.</p>;
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader><TableRow><TableHead>موضوع پرتکرار</TableHead><TableHead>تعداد</TableHead></TableRow></TableHeader>
        <TableBody>
          {data.conversation.topTopics.map(({ topic, n }) => (
            <TableRow key={topic}><TableCell>{topic}</TableCell><TableCell>{faNumber(n)}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ReportSections({ data }: { data: ReportData }) {
  const answeredTotal = data.conversation.answered.assistant + data.conversation.answered.support;
  const stockTotal = data.stockNow.in_stock + data.stockNow.out_of_stock + data.stockNow.unknown;
  return (
    <div className="space-y-8">
      <MetricGroup title="گفت‌وگو">
        <Metric label="گفت‌وگوهای بازشده" value={faNumber(data.conversation.opened)} />
        <MissingMetric label="میانگین پیام تا بسته‌شدن" reason="این شاخص در خروجی فعلی سرویس گزارش نیست." />
        <Metric label="گفت‌وگوهای بسته‌شده" value={faNumber(data.conversation.closed)} />
        <Metric
          label="پیام‌های پاسخ‌داده"
          value={faNumber(answeredTotal)}
          description={`دستیار: ${faNumber(data.conversation.answered.assistant)} · پشتیبان: ${faNumber(data.conversation.answered.support)}`}
        />
        <Card className="sm:col-span-2 xl:col-span-2">
          <CardHeader><CardTitle>موضوع‌های پرتکرار</CardTitle></CardHeader>
          <CardContent className="pt-3"><ConversationTopics data={data} /></CardContent>
        </Card>
      </MetricGroup>

      <MetricGroup title="ارجاع">
        <Metric label="نرخ ارجاع" value={percent(data.referral.rate)} description={`${faNumber(data.referral.withReferral)} از ${faNumber(data.referral.of)} گفت‌وگو`} />
        <Metric label="ارجاع بی‌رسیدگی بیش از ۳۰ دقیقه" value={faNumber(data.referral.unattendedOver30m)} />
        <Metric label="خطای ثبت ارجاع" value={faNumber(data.referral.writeErrors)} />
      </MetricGroup>

      <MetricGroup title="نتیجه">
        <Metric
          label="نرخ حل"
          value={percent(data.outcome.resolutionRate)}
          description={`با «بله» مشتری: ${faNumber(data.outcome.byCustomer)} · با ثبت پشتیبان: ${faNumber(data.outcome.byAdmin)}`}
        />
        <Metric label="بسته بدون تأیید" value={faNumber(data.outcome.closedUnconfirmed)} />
        <Metric label="بازگشایی" value={faNumber(data.outcome.reopened)} />
      </MetricGroup>

      <MetricGroup title="پاسخ دستیار">
        <Metric label="میانه زمان پاسخ" value={duration(data.assistant.responseMs.median)} />
        <Metric label="صدک ۹۵ زمان پاسخ" value={duration(data.assistant.responseMs.p95)} description={`هدف: ${duration(data.assistant.responseMs.target)}`} />
        <Metric label="نبود پاسخ" value={faNumber(data.assistant.noAnswer)} />
        <Metric label="ادعای حساس" value={<Badge variant="outline">نیازمند برچسب</Badge>} description="برای محاسبه، بازبینی انسانی و برچسب آزمون لازم است." />
        <MissingMetric label="پیام بی‌پاسخ بیش از ۳۰ دقیقه" reason="این شاخص در خروجی فعلی سرویس گزارش نیست." />
      </MetricGroup>

      <MetricGroup title="موجودی">
        <Metric label="موجود" value={faNumber(data.stockNow.in_stock)} />
        <Metric label="ناموجود" value={faNumber(data.stockNow.out_of_stock)} />
        <Metric label="نامشخص" value={faNumber(data.stockNow.unknown)} description={`وضعیت لحظه‌ای ${faNumber(stockTotal)} گونهٔ فعال`} />
      </MetricGroup>

      <MetricGroup title="خرید و درخواست‌ها">
        <Metric label="پیشنهادهای محصول" value={faNumber(data.shopping.recommendations)} />
        <Metric label="جست‌وجوهای بی‌نتیجه" value={faNumber(data.shopping.noResult)} />
        <Metric label="پیشنهاد جایگزین" value={faNumber(data.shopping.alternatives)} />
        <Metric label="پرسش درباره محصول ناموجود" value={faNumber(data.shopping.outOfStockAsked)} />
        <p className="text-caption text-muted-foreground sm:col-span-2 xl:col-span-3">نتیجه خرید در دسترس نیست؛ داده سفارش ثبت نمی‌شود.</p>
        <MissingMetric label="محدودیت‌های پرتکرار در جست‌وجوهای بی‌نتیجه" reason="سرویس فعلی این جزئیات را برای صفحه گزارش برنمی‌گرداند." />
        <MissingMetric label="کمک در تردید خرید: مانع و نتیجه" reason="سرویس فعلی این جزئیات را برای صفحه گزارش برنمی‌گرداند." />
        <MissingMetric label="نیازهای پوشش‌داده‌نشده" reason="فهرست ویژگی‌ها و مقدارهای پرتکرار در خروجی فعلی موجود نیست." />
      </MetricGroup>
    </div>
  );
}

export default async function StoreReportPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireStoreManager().catch((error: unknown) => {
    if (!(error instanceof AccessError)) throw error;
    if (error.status === 401) redirect("/login/store?next=%2Fstore%2Freport");
    redirect("/denied?panel=store");
  });
  const params = await searchParams;
  const range = resolveReportRange(first(params.range), first(params.from), first(params.to));
  const rangeOptions = [
    { value: "today", label: "امروز" },
    { value: "7d", label: "۷ روز" },
    { value: "30d", label: "۳۰ روز" },
    { value: "custom", label: "دلخواه" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="گزارش سنجش" actions={range.ok ? <ReportExportButton from={range.fromDay} to={range.toDay} /> : undefined} />

      <form method="get" action="/store/report" className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-4">
        <label className="flex min-w-36 flex-col gap-1.5 text-label">
          بازه
          <select name="range" defaultValue={range.selection} className="h-10 rounded-md border bg-background px-3 text-body">
            {rangeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-label">
          از
          <input name="from" type="date" defaultValue={range.fromDay} className="h-10 rounded-md border bg-background px-3 text-body" />
        </label>
        <label className="flex flex-col gap-1.5 text-label">
          تا
          <input name="to" type="date" defaultValue={range.toDay} className="h-10 rounded-md border bg-background px-3 text-body" />
        </label>
        <Button type="submit" variant="outline">نمایش گزارش</Button>
      </form>

      {!range.ok ? (
        <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-body text-destructive">{range.error}</p>
      ) : (
        <ReportContent range={range} />
      )}
    </div>
  );
}

async function ReportContent({ range }: { range: Extract<ReturnType<typeof resolveReportRange>, { ok: true }> }) {
  const data = await report(range.from, range.to);
  return (
    <div className="space-y-6">
      {data.missingEvents > 0 && (
        <p role="status" className="rounded-md border border-warning bg-warning/10 p-3 text-body">
          رویدادهای ثبت‌نشده در این بازه: {faNumber(data.missingEvents)}. عددهای این گزارش ممکن است کمتر از واقعیت باشند.
        </p>
      )}
      {data.empty && (
        <EmptyState title="در این بازه داده‌ای ثبت نشده است." />
      )}
      {data.empty ? (
        <MetricGroup title="موجودی">
          <Metric label="موجود" value={faNumber(data.stockNow.in_stock)} />
          <Metric label="ناموجود" value={faNumber(data.stockNow.out_of_stock)} />
          <Metric label="نامشخص" value={faNumber(data.stockNow.unknown)} />
        </MetricGroup>
      ) : (
        <ReportSections data={data} />
      )}
    </div>
  );
}
