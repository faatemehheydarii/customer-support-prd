"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { faDate, faDateTime, faNumber } from "@/lib/format";
import { saveKnowledgeAction } from "@/app/store/knowledge/actions";
import type { knowledgeDetail } from "@/server/store/knowledge";

type Detail = NonNullable<Awaited<ReturnType<typeof knowledgeDetail>>>;
type HistoryVersion = Detail["history"][number];
const TOPIC_SUGGESTIONS = ["ارسال", "مرجوعی", "راهنمای سایز", "پرداخت"];

function dateInputValue(value: string | null | undefined) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export function KnowledgeEditor({
  sourceId,
  detail,
  canEdit,
  isExpired,
}: {
  sourceId: string | null;
  detail: Detail | null;
  canEdit: boolean;
  isExpired: boolean;
}) {
  const router = useRouter();
  const initial = detail?.draft ?? detail?.approved;
  const [topic, setTopic] = useState(initial?.topic ?? "");
  const [question, setQuestion] = useState(initial?.question ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [validUntil, setValidUntil] = useState(dateInputValue(initial?.validUntil));
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const expectedVersion = detail?.approved?.version ?? null;

  function save(approve: boolean) {
    setError("");
    if (approve && validUntil) {
      const endOfDay = new Date(`${validUntil}T23:59:59+03:30`).getTime();
      if (endOfDay < Date.now() && !window.confirm("این سیاست از همین حالا منقضی است و استفاده نمی‌شود. بااین‌حال تأیید کنید؟")) return;
    }

    startTransition(async () => {
      try {
        const result = await saveKnowledgeAction(
          sourceId,
          { topic, question, body, validUntil: validUntil || null },
          approve,
          expectedVersion,
        );
        if (!result.ok) {
          setError(result.error);
          return;
        }
        toast.success(approve ? "اطلاعات تأیید شد." : "پیش‌نویس ذخیره شد.");
        router.push(`/store/knowledge/${result.sourceId}`);
        router.refresh();
      } catch {
        setError("ذخیرهٔ دانش انجام نشد. دوباره تلاش کنید.");
      }
    });
  }

  function submitDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={sourceId ? "ویرایش دانشنامه فروشگاه" : "افزودن اطلاعات به دانشنامه"}
        description={isExpired ? "تاریخ اعتبار این سیاست گذشته است؛ دستیار از آن استفاده نمی‌کند." : undefined}
        actions={<Button asChild variant="outline"><Link href="/store/knowledge"><ArrowRightIcon />بازگشت</Link></Button>}
      />

      {detail?.draft && (
        <p className="rounded-md border bg-muted p-3 text-caption">
          این مورد یک پیش‌نویس دارد؛ تا تأیید نشود، دستیار از آن استفاده نمی‌کند.
        </p>
      )}

      {detail?.approved && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>نسخهٔ فعلی مورد تأیید</CardTitle>
              <Badge variant={isExpired ? "warning" : "success"}>{isExpired ? "منقضی" : "معتبر"}</Badge>
            </div>
            <CardDescription>نسخه {faNumber(detail.approved.version)} · {detail.approved.validUntil ? `اعتبار تا ${faDate(detail.approved.validUntil)}` : "بدون انقضا"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="font-medium">{detail.approved.topic}</p>
            <p>{detail.approved.question}</p>
            <p className="whitespace-pre-wrap text-body">{detail.approved.body}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{detail?.draft ? "ویرایش پیش‌نویس" : sourceId ? "ویرایش منبع" : "اطلاعات تازه"}</CardTitle>
          <CardDescription>متن ساده بنویسید؛ تصویر و جدول در این بخش پشتیبانی نمی‌شود.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} className="space-y-4" onSubmit={submitDraft}>
            <label className="flex flex-col gap-1.5 text-label">
              موضوع *
              <Input disabled={!canEdit || isPending} required value={topic} onChange={(event) => setTopic(event.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              {TOPIC_SUGGESTIONS.map((suggestion) => (
                <Button key={suggestion} type="button" size="sm" variant="outline" disabled={!canEdit || isPending} onClick={() => setTopic(suggestion)}>
                  {suggestion}
                </Button>
              ))}
            </div>
            <label className="flex flex-col gap-1.5 text-label">
              پرسش *
              <Input disabled={!canEdit || isPending} required value={question} onChange={(event) => setQuestion(event.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5 text-label">
              متن پاسخ *
              <Textarea disabled={!canEdit || isPending} required value={body} onChange={(event) => setBody(event.target.value)} />
            </label>
            <label className="flex max-w-sm flex-col gap-1.5 text-label">
              تاریخ اعتبار (اختیاری)
              <Input disabled={!canEdit || isPending} type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} />
            </label>
            {error && <p role="alert" className="text-caption text-destructive">{error}</p>}
            {canEdit && (
              <div className="flex flex-wrap gap-3">
                <Button type="button" disabled={isPending} onClick={() => {
                  if (formRef.current?.reportValidity()) save(true);
                }}>{isPending ? "در حال ذخیره…" : "تأیید"}</Button>
                <Button type="submit" variant="outline" disabled={isPending}>{isPending ? "در حال ذخیره…" : "ذخیره پیش‌نویس"}</Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {detail && detail.history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>سابقه نسخه‌های تأییدشده</CardTitle>
            <CardDescription>شناسهٔ ثبت‌کننده در سرویس فعلی موجود است؛ نام نمایشی و متن نسخه‌های پیشین بازگردانده نمی‌شود.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>نسخه</TableHead>
                    <TableHead>زمان</TableHead>
                    <TableHead>ثبت‌کننده</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detail.history.map((version: HistoryVersion) => (
                    <TableRow key={version.version}>
                      <TableCell>{faNumber(version.version)}</TableCell>
                      <TableCell>{version.at ? faDateTime(version.at) : "—"}</TableCell>
                      <TableCell className="font-mono text-caption" dir="ltr">{version.by ?? "نامشخص"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
