"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock3, Info, RefreshCw, Search, SearchX } from "lucide-react";
import { REFERRAL_REASONS } from "@/contracts/enums";
import {
  filterActionQueue,
  type ActionQueueAssigneeFilter,
  type ActionQueueView,
} from "@/domain/admin/action-queue";
import type { MockAdminQueueItem } from "@/mocks/admin";
import { faMinutesAgo, faNumber, normalizeFa } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { takeOverAdminConversation } from "@/app/admin/conversation-actions";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";

const QUEUE_VIEWS: { value: ActionQueueView; label: string }[] = [
  { value: "all", label: "همه" },
  { value: "needs-human", label: "نیازمند انسان" },
  { value: "in-progress", label: "در حال رسیدگی" },
  { value: "closed", label: "بسته" },
];

type ActionQueueProps = {
  items: MockAdminQueueItem[];
  now: string;
  loadState?: "ready" | "loading" | "error";
};

function isAssigneeFilter(value: string, items: MockAdminQueueItem[]): value is ActionQueueAssigneeFilter {
  return (
    value === "all" ||
    value === "unassigned" ||
    value === "mine" ||
    items.some((item) => item.assignee && value === `admin:${item.assignee.id}`)
  );
}

function waitMinutes(item: MockAdminQueueItem, view: ActionQueueView, now: string): number {
  const start = view === "closed" ? item.closedAt : item.lastUnansweredAt ?? item.referralOpenedAt;
  if (!start) return 0;
  return Math.max(0, Math.floor((new Date(now).getTime() - new Date(start).getTime()) / 60_000));
}

function QueueLoading() {
  return (
    <div role="status" aria-label="در حال بارگذاری صف" className="space-y-3 rounded-lg border bg-card p-5">
      <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      <div className="h-12 animate-pulse rounded bg-muted" />
      <div className="h-12 animate-pulse rounded bg-muted" />
      <div className="h-12 animate-pulse rounded bg-muted" />
      <span className="sr-only">در حال بارگذاری</span>
    </div>
  );
}

export function ActionQueue({ items, now, loadState = "ready" }: ActionQueueProps) {
  const router = useRouter();
  const [view, setView] = useState<ActionQueueView>("all");
  const [assignee, setAssignee] = useState<ActionQueueAssigneeFilter>("all");
  const [query, setQuery] = useState("");
  const [isRefreshing, startRefresh] = useTransition();

  const rows = useMemo(
    () => filterActionQueue(items, { view, assignee, query }),
    [items, view, assignee, query],
  );
  const assignees = useMemo(
    () => Array.from(new Map(items.flatMap((item) => item.assignee ? [[item.assignee.id, item.assignee] as const] : [])).values()),
    [items],
  );
  const searchApplied = normalizeFa(query).length >= 2;
  const hasFilters = view !== "all" || assignee !== "all";

  function refreshQueue() {
    startRefresh(() => {
      router.refresh();
    });
  }

  function clearFilters() {
    setView("all");
    setAssignee("all");
  }

  return (
    <section className="min-w-0">
      <PageHeader
        title="صف اقدام"
        actions={
          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-start">
            <span className="text-caption text-muted-foreground" aria-live="polite">
              آخرین به‌روزرسانی: همین حالا
            </span>
            <Button type="button" variant="outline" onClick={refreshQueue} disabled={isRefreshing}>
              <RefreshCw className={isRefreshing ? "animate-spin" : ""} aria-hidden="true" />
              به‌روزرسانی
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex min-w-0 flex-col gap-4">
        <div className="overflow-x-auto">
          <Tabs
            value={view}
            onValueChange={(value) => {
              const nextView = QUEUE_VIEWS.find((option) => option.value === value);
              if (nextView) setView(nextView.value);
            }}
          >
            <TabsList aria-label="فیلتر وضعیت" className="w-full min-w-max justify-between sm:w-auto sm:justify-start">
              {QUEUE_VIEWS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(14rem,2fr)]">
          <label className="flex min-w-0 flex-col gap-1.5 text-label">
            <span>مسئول</span>
            <Select
              value={assignee}
              onValueChange={(value) => {
                if (isAssigneeFilter(value, items)) setAssignee(value);
              }}
            >
              <SelectTrigger aria-label="فیلتر مسئول">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="unassigned">بدون مسئول</SelectItem>
                <SelectItem value="mine">من</SelectItem>
                {assignees.map((admin) => (
                  <SelectItem key={admin.id} value={`admin:${admin.id}`}>{admin.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5 text-label">
            <span>جست‌وجو</span>
            <span className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جست‌وجو در صف: شماره، متن پیام یا نام محصول"
                aria-label="جست‌وجو در صف: شماره، متن پیام یا نام محصول"
                className="ps-10"
              />
            </span>
          </label>
        </div>
      </div>

      {view !== "closed" && (
        <p className="mb-3 rounded-md border border-foreground/10 bg-card px-3 py-2 text-body">
          هر درخواست «نیازمند رسیدگی» را یکی از شما تحویل می‌گیرد: «تحویل می‌گیرم» را بزنید، به مشتری جواب بدهید و در آخر مکالمه را ببندید یا به دستیار برگردانید. تا وقتی کسی تحویل نگرفته، دستیار به مشتری گفته منتظر بماند.
        </p>
      )}
      {view !== "closed" && (
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-muted/70 px-3 py-2 text-caption text-muted-foreground">
          <span className="inline-flex items-center gap-1" title="از آخرین پیام بی‌پاسخ مشتری؛ اگر پیام بی‌پاسخی نیست، از ارجاع باز فعلی.">
            <Info className="size-4" aria-hidden="true" />
            انتظار مشتری از آخرین پیام بی‌پاسخ مشتری محاسبه می‌شود.
          </span>
          <span>از ۱۵ دقیقه: کهربایی</span>
          <span>از ۳۰ دقیقه: قرمز</span>
        </div>
      )}

      {loadState === "loading" ? (
        <QueueLoading />
      ) : loadState === "error" ? (
        <EmptyState
          title="صف بارگذاری نشد. دوباره تلاش کنید."
          icon={<AlertCircle />}
          action={<Button type="button" onClick={refreshQueue}>تلاش دوباره</Button>}
        />
      ) : rows.length === 0 && searchApplied ? (
        <EmptyState
          title="نتیجه‌ای در صف پیدا نشد."
          icon={<SearchX />}
          action={<Button type="button" variant="outline" onClick={() => setQuery("")}>پاک‌کردن جست‌وجو</Button>}
        />
      ) : rows.length === 0 && hasFilters ? (
        <EmptyState
          title="نتیجه‌ای با این فیلتر نیست"
          icon={<SearchX />}
          action={<Button type="button" variant="outline" onClick={clearFilters}>پاک‌کردن فیلتر</Button>}
        />
      ) : rows.length === 0 ? (
        <EmptyState title="فعلاً درخواستی منتظر رسیدگی نیست." />
      ) : (
        <Table className="min-w-[700px]">
          <TableHeader>
            <TableRow>
              <TableHead>وضعیت و علت</TableHead>
              <TableHead>آخرین پیام</TableHead>
              <TableHead>{view === "closed" ? "زمان بستن" : "انتظار مشتری"}</TableHead>
              <TableHead>مسئول</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => {
              const age = waitMinutes(item, view, now);
              const isUnread = item.unread;
              const isLate = view !== "closed" && item.state === "S4" && age >= 15;
              const waitColor = age >= 30 ? "text-destructive" : age >= 15 ? "text-amber-700" : "text-muted-foreground";
              const time = view === "closed" ? item.closedAt : item.lastUnansweredAt ?? item.referralOpenedAt;

              return (
                <TableRow key={item.conversationId} className={isUnread ? "bg-secondary/60" : undefined}>
                  <TableCell className="min-w-40">
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge state={item.state} />
                      <span className="text-caption text-muted-foreground">{REFERRAL_REASONS[item.referralReason]}</span>
                      {isLate && (
                        <span className={`inline-flex items-center gap-1 text-caption font-medium ${waitColor}`}>
                          <Clock3 className="size-3.5" aria-hidden="true" />
                          بی‌پاسخ
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-80">
                    <div className="flex flex-col gap-1">
                      <div className="flex min-w-0 items-center gap-2">
                        {isUnread && (
                          <span className="shrink-0 text-caption font-medium text-primary" aria-label="پیام تازه">
                            <span aria-hidden="true">●</span> پیام تازه
                          </span>
                        )}
                        <Link
                          href={`/admin/conversations/${encodeURIComponent(item.routeKey)}`}
                          className="truncate text-primary underline-offset-4 hover:underline"
                          title={item.latestCustomerMessage}
                        >
                          {item.latestCustomerMessage}
                        </Link>
                      </div>
                      <span className="text-caption text-muted-foreground" title={item.conversationId} dir="ltr">#{item.conversationId.slice(-6)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {time && (
                      <span className={`inline-flex items-center gap-1 whitespace-nowrap ${view === "closed" ? "text-muted-foreground" : waitColor}`}>
                        {(view !== "closed" && age >= 15) && <Clock3 className="size-4" aria-hidden="true" />}
                        {faMinutesAgo(time, new Date(now))}
                        {view !== "closed" && age >= 15 && <span className="sr-only">، {faNumber(age)} دقیقه</span>}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.assignee ? (
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-caption font-semibold text-secondary-foreground" aria-hidden="true">
                          {item.assignee.name.slice(0, 1)}
                        </span>
                        {item.assignee.name}
                      </span>
                    ) : item.state === "S3" ? (
                      <TakeButton conversationId={item.conversationId} routeKey={item.routeKey} />
                    ) : (
                      <span aria-label="بدون مسئول">—</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

/** Take a waiting conversation straight from the queue, then open it (Saeed, Dec 14). */
function TakeButton({ conversationId, routeKey }: { conversationId: string; routeKey: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        disabled={pending}
        onClick={() => start(async () => {
          const r = await takeOverAdminConversation(conversationId);
          if (r.ok) router.push(`/admin/conversations/${encodeURIComponent(routeKey)}`);
          else setError(r.error);
        })}
      >
        تحویل می‌گیرم
      </Button>
      {error && <span className="text-caption text-destructive" role="alert">{error}</span>}
    </span>
  );
}
