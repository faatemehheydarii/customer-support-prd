import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InventoryForm } from "@/components/store/inventory-form";
import { variantInventory } from "@/server/store/inventory";
import { currentUser } from "@/server/auth/guards";
import { DISCREPANCY_TYPES, STOCK_RESULTS } from "@/contracts/enums";
import { faDateTime, faMinutesAgo, faNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

// SCR-21 (PRD-05c §5c.3, US-05-02). Read for every store role; actions need the «بررسی موجودی» edit permission.
export default async function VariantInventoryPage({ params }: { params: Promise<{ variantId: string }> }) {
  const { variantId } = await params;
  const [v, user] = await Promise.all([variantInventory(variantId), currentUser()]);
  if (!v) notFound();
  const canEdit = user?.storeRole === "manager" || user?.permissions.some((p) => p.category === "inventory" && p.level === "edit");
  const c = v.current;
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/store" className="flex w-fit items-center gap-1 text-label text-primary hover:underline">
          <ArrowRightIcon className="size-4" /> بازگشت
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-display font-bold">{v.variant}</h1>
          {v.openCases.map((d) => <Badge key={d.id} variant="outline">{DISCREPANCY_TYPES[d.type]}</Badge>)}
        </div>
        <p className="text-body text-muted-foreground">جواب فعلی دستیار به مشتری: <strong>{STOCK_RESULTS[v.result]}</strong></p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-title">داده فعلی</CardTitle></CardHeader>
        <CardContent className="text-body">
          {c ? (
            <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2">
              <dt className="text-muted-foreground">وضعیت</dt><dd>{c.availability ? STOCK_RESULTS[c.availability] : "—"}{c.quantity != null && ` · ${faNumber(c.quantity)} عدد`}</dd>
              <dt className="text-muted-foreground">منبع</dt><dd>{c.source ?? "—"}</dd>
              <dt className="text-muted-foreground">آخرین تأیید</dt><dd>{c.verifiedAt ? `${faDateTime(c.verifiedAt)} (${faMinutesAgo(c.verifiedAt)})` : "—"}</dd>
              <dt className="text-muted-foreground">نسخه</dt><dd>{faNumber(c.version)}</dd>
            </dl>
          ) : (
            <p>موجودی ثبت نشده</p>
          )}
        </CardContent>
      </Card>

      {v.draft && (
        <Card className="border-warning">
          <CardContent className="flex flex-col gap-1 pt-6 text-body">
            <Badge variant="outline" className="w-fit">منتظر تأیید — دستیار تا تأیید از آن استفاده نمی‌کند</Badge>
            <span>پیش‌نویس: {v.draft.availability ? STOCK_RESULTS[v.draft.availability] : "—"}{v.draft.quantity != null && ` · ${faNumber(v.draft.quantity)} عدد`} · {faMinutesAgo(v.draft.createdAt)}</span>
          </CardContent>
        </Card>
      )}

      {canEdit ? (
        <InventoryForm
          variantId={v.variantId}
          current={c ? { availability: c.availability, quantity: c.quantity, version: c.version } : null}
          draft={v.draft ? { availability: v.draft.availability, quantity: v.draft.quantity } : null}
          openCaseId={v.openCases[0]?.id ?? null}
        />
      ) : (
        <p className="text-body text-muted-foreground">شما اجازه ویرایش «بررسی موجودی» را ندارید؛ این صفحه فقط برای دیدن است.</p>
      )}

      <Card>
        <CardHeader><CardTitle className="text-title">سابقه نسخه‌ها</CardTitle></CardHeader>
        <CardContent>
          {v.history.length === 0 ? <p className="text-body text-muted-foreground">نسخه‌ای ثبت نشده است.</p> : (
            <Table>
              <TableHeader><TableRow><TableHead>نسخه</TableHead><TableHead>مقدار</TableHead><TableHead>زمان تأیید</TableHead></TableRow></TableHeader>
              <TableBody>
                {v.history.map((h) => (
                  <TableRow key={h.version}>
                    <TableCell className="tabular-nums">{faNumber(h.version)}</TableCell>
                    <TableCell>{h.availability ? STOCK_RESULTS[h.availability] : "—"}{h.quantity != null && ` · ${faNumber(h.quantity)}`}</TableCell>
                    <TableCell>{h.verifiedAt ? faDateTime(h.verifiedAt) : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
