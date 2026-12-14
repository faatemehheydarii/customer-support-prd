"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RefreshCw } from "lucide-react";
import { faMinutesAgo, faNumber } from "@/lib/format";
import type { MockAdminBotResponseType } from "@/mocks/admin";
import {
  BOT_RESPONSE_TYPE_LABELS,
  filterBotReviewItems,
  sampleBotReviewItems,
  type BotReviewDateFilter,
  type BotReviewFilters,
  type BotReviewItem,
  type BotReviewStatusFilter,
} from "@/domain/admin/bot-review";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

const STATUS_OPTIONS: { value: BotReviewStatusFilter; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "waiting", label: "منتظر مشتری" },
  { value: "closed", label: "بسته" },
];

const RESPONSE_TYPES: MockAdminBotResponseType[] = [
  "no-answer",
  "templated",
  "unknown-stock",
  "out-of-scope",
];

const DATE_RANGE_OPTIONS: { value: BotReviewDateFilter; label: string }[] = [
  { value: "today", label: "امروز" },
  { value: "7days", label: "۷ روز" },
  { value: "30days", label: "۳۰ روز" },
  { value: "custom", label: "دلخواه" },
];

type BotConversationsProps = {
  items: BotReviewItem[];
  now: string;
  loadState?: "ready" | "loading" | "error";
};

function LoadingState() {
  return (
    <div role="status" aria-label="در حال بارگذاری گفت‌وگوها" className="space-y-3 rounded-lg border bg-card p-5">
      <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      <div className="h-12 animate-pulse rounded bg-muted" />
      <div className="h-12 animate-pulse rounded bg-muted" />
      <span className="sr-only">در حال بارگذاری</span>
    </div>
  );
}

function filterSummary(filters: BotReviewFilters): string {
  const statusLabel = STATUS_OPTIONS.find((option) => option.value === filters.status)?.label ?? "همه";
  const responseLabels = filters.responseTypes.map((type) => BOT_RESPONSE_TYPE_LABELS[type]);
  const dateLabel = DATE_RANGE_OPTIONS.find((option) => option.value === filters.dateRange)?.label ?? "";
  return [statusLabel, ...responseLabels, dateLabel].filter(Boolean).join(" · ");
}

export function BotConversations({ items, now, loadState = "ready" }: BotConversationsProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [filters, setFilters] = useState<BotReviewFilters>({
    status: "all",
    responseTypes: [],
    dateRange: "30days",
    fromDate: "",
    toDate: "",
  });
  const [sample, setSample] = useState<BotReviewItem[] | null>(null);
  const filteredItems = useMemo(
    () => filterBotReviewItems(items, filters, new Date(now)),
    [items, filters, now],
  );
  const visibleItems = sample ?? filteredItems;

  function updateFilters(update: Partial<BotReviewFilters>) {
    setFilters((current) => ({ ...current, ...update }));
    setSample(null);
  }

  function toggleResponseType(type: MockAdminBotResponseType) {
    const responseTypes = filters.responseTypes.includes(type)
      ? filters.responseTypes.filter((value) => value !== type)
      : [...filters.responseTypes, type];
    updateFilters({ responseTypes });
  }

  function refreshList() {
    startRefresh(() => router.refresh());
  }

  function createSample() {
    setSample(sampleBotReviewItems(filteredItems));
  }

  return (
    <section className="min-w-0">
      <PageHeader
        title="گفت‌وگوهای دستیار"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={createSample} disabled={filteredItems.length === 0}>
              ۱۰ گفت‌وگوی تصادفی برای بازبینی
            </Button>
            <span className="text-caption text-muted-foreground" aria-live="polite">
              آخرین به‌روزرسانی: همین حالا
            </span>
            <Button type="button" variant="outline" onClick={refreshList} disabled={isRefreshing}>
              <RefreshCw className={isRefreshing ? "animate-spin" : ""} aria-hidden="true" />
              به‌روزرسانی
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex min-w-0 flex-col gap-4">
        <div className="overflow-x-auto">
          <Tabs
            value={filters.status}
            onValueChange={(value) => {
              const status = STATUS_OPTIONS.find((option) => option.value === value)?.value;
              if (status) updateFilters({ status });
            }}
          >
            <TabsList aria-label="فیلتر وضعیت" className="w-full min-w-max justify-between sm:w-auto sm:justify-start">
              {STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(14rem,1fr)]">
          <fieldset className="flex min-w-0 flex-wrap gap-x-4 gap-y-2 rounded-md border bg-card px-3 py-2">
            <legend className="px-1 text-label font-medium">نوع پاسخ</legend>
            {RESPONSE_TYPES.map((type) => (
              <label key={type} className="inline-flex items-center gap-2 text-body">
                <input
                  type="checkbox"
                  checked={filters.responseTypes.includes(type)}
                  onChange={() => toggleResponseType(type)}
                  className="size-4 accent-primary"
                />
                {BOT_RESPONSE_TYPE_LABELS[type]}
              </label>
            ))}
          </fieldset>

          <label className="flex min-w-0 flex-col gap-1.5 text-label">
            <span>بازه زمانی</span>
            <Select
              value={filters.dateRange}
              onValueChange={(value) => {
                const dateRange = DATE_RANGE_OPTIONS.find((option) => option.value === value)?.value;
                if (dateRange) updateFilters({ dateRange });
              }}
            >
              <SelectTrigger aria-label="فیلتر بازه زمانی">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_RANGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>

        {filters.dateRange === "custom" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-label">
              <span>از تاریخ</span>
              <Input
                type="date"
                value={filters.fromDate}
                max={filters.toDate || undefined}
                onChange={(event) => updateFilters({ fromDate: event.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-label">
              <span>تا تاریخ</span>
              <Input
                type="date"
                value={filters.toDate}
                min={filters.fromDate || undefined}
                onChange={(event) => updateFilters({ toDate: event.target.value })}
              />
            </label>
          </div>
        )}
      </div>

      {sample !== null && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-secondary px-4 py-3">
          <p className="text-body font-medium">نمونه تصادفی از {filterSummary(filters)}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={createSample}>نمونه تازه</Button>
            <Button type="button" variant="ghost" onClick={() => setSample(null)}>بازگشت به فهرست</Button>
          </div>
        </div>
      )}

      {loadState === "loading" ? (
        <LoadingState />
      ) : loadState === "error" ? (
        <EmptyState
          title="فهرست بارگذاری نشد. دوباره تلاش کنید."
          icon={<AlertCircle />}
          action={<Button type="button" onClick={refreshList}>تلاش دوباره</Button>}
        />
      ) : visibleItems.length === 0 ? (
        <EmptyState title="گفت‌وگویی با این فیلتر نیست." />
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow>
                <TableHead>وضعیت</TableHead>
                <TableHead>آخرین پیام</TableHead>
                <TableHead>از آخرین پیام</TableHead>
                <TableHead>بازبینی</TableHead>
                <TableHead>نوع پاسخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.map((item) => {
                const detailHref = `/admin/conversations/${encodeURIComponent(item.queueItem.routeKey)}?returnTo=%2Fadmin%2Fbot-conversations`;
                return (
                  <TableRow key={item.queueItem.routeKey}>
                    <TableCell><StatusBadge state={item.queueItem.state} /></TableCell>
                    <TableCell className="max-w-96">
                      <Link
                        href={detailHref}
                        className="block truncate text-primary underline-offset-4 hover:underline"
                        title={item.latestMessage.body}
                      >
                        {item.latestMessage.body}
                      </Link>
                      <span className="text-caption text-muted-foreground" title={item.queueItem.conversationId} dir="ltr">#{item.queueItem.conversationId.slice(-6)}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {faMinutesAgo(item.latestMessageAt, new Date(now))}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {faNumber(item.reviewedResponseCount)} از {faNumber(item.assistantResponseCount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {item.responseTypes.length > 0
                          ? item.responseTypes.map((type) => (
                            <Badge key={type} variant="outline">{BOT_RESPONSE_TYPE_LABELS[type]}</Badge>
                          ))
                          : <span aria-label="نوع پاسخی ثبت نشده">—</span>}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
