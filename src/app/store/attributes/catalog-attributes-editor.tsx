"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveAttributeAction } from "@/app/store/attributes/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { listAttributes } from "@/server/store/catalog";

type Attribute = Awaited<ReturnType<typeof listAttributes>>[number];
type Selection = { kind: "new" } | { kind: "edit"; attribute: Attribute } | null;

function AttributeForm({
  selection,
  canEdit,
  onCancel,
  onSaved,
}: {
  selection: Exclude<Selection, null>;
  canEdit: boolean;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const attribute = selection.kind === "edit" ? selection.attribute : null;
  const [name, setName] = useState(attribute?.name ?? "");
  const [valuesText, setValuesText] = useState(attribute?.values.join("\n") ?? "");
  const [level, setLevel] = useState<"product" | "variant">(attribute?.level ?? "product");
  const [isActive, setIsActive] = useState(attribute?.isActive ?? true);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const values = valuesText.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
        const result = await saveAttributeAction(attribute?.id ?? null, { name, values, level, isActive });
        if (!result.ok) {
          setError(result.error);
          toast.error(result.error);
          return;
        }
        toast.success("ویژگی تأیید و ذخیره شد.");
        onSaved();
        router.refresh();
      } catch {
        const message = "ذخیرهٔ ویژگی انجام نشد. دوباره تلاش کنید.";
        setError(message);
        toast.error(message);
      }
    });
  }

  return (
    <Card>
      <CardHeader><CardTitle>{attribute ? "ویرایش ویژگی" : "افزودن ویژگی"}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="rounded-md border bg-muted p-3 text-caption text-muted-foreground">
          سرویس فعلی فقط نوع «فهرست مقدار» و ذخیرهٔ تأییدشده را پشتیبانی می‌کند. هم‌ارزها، کلید جست‌وجو، پیش‌نویس و سابقهٔ نسخه در انتظار تکمیل قرارداد سرور است.
        </p>
        <form className="space-y-4" onSubmit={submit}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="attribute-name">نام ویژگی *</Label>
            <Input id="attribute-name" required value={name} disabled={!canEdit || pending} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="attribute-type">نوع مقدار</Label>
            <Input id="attribute-type" value="فهرست مقدار" disabled readOnly />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="attribute-values">مقدارهای مجاز (هر مقدار در یک خط) *</Label>
            <textarea
              id="attribute-values"
              required
              value={valuesText}
              disabled={!canEdit || pending}
              onChange={(event) => setValuesText(event.target.value)}
              rows={5}
              className="min-h-28 rounded-md border bg-background px-3 py-2 text-body"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="attribute-level">سطح</Label>
            <select
              id="attribute-level"
              value={level}
              disabled={!canEdit || pending}
              onChange={(event) => setLevel(event.target.value as "product" | "variant")}
              className="h-10 rounded-md border bg-background px-3 text-body"
            >
              <option value="product">محصول</option>
              <option value="variant">گونه</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-body">
            <input type="checkbox" checked={isActive} disabled={!canEdit || pending} onChange={(event) => setIsActive(event.target.checked)} />
            ویژگی فعال است
          </label>
          <p className="text-caption text-muted-foreground">ویژگی حذف نمی‌شود؛ برای کنارگذاشتن آن، وضعیت را غیرفعال کنید.</p>
          <p className="text-caption text-muted-foreground">قابل جست‌وجو: این گزینه تا تکمیل قرارداد سرور قابل تنظیم نیست.</p>
          {error && <p role="alert" className="text-caption text-destructive">{error}</p>}
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>{pending ? "در حال ذخیره…" : "تأیید"}</Button>
              <Button type="button" variant="outline" disabled title="ذخیرهٔ پیش‌نویس در سرویس فعلی پشتیبانی نمی‌شود.">ذخیره پیش‌نویس</Button>
              <Button type="button" variant="ghost" disabled={pending} onClick={onCancel}>انصراف</Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

export function CatalogAttributesEditor({ attributes, canEdit }: { attributes: Attribute[]; canEdit: boolean }) {
  const [selection, setSelection] = useState<Selection>(null);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,1fr)]">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3">
          <CardTitle>ویژگی‌های تعریف‌شده</CardTitle>
          {canEdit && <Button type="button" onClick={() => setSelection({ kind: "new" })}>افزودن ویژگی</Button>}
        </CardHeader>
        <CardContent>
          {attributes.length === 0 ? (
            <p className="rounded-md border border-dashed p-6 text-center text-body text-muted-foreground">هنوز ویژگی کاتالوگی ثبت نشده است.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ویژگی</TableHead>
                    <TableHead>نوع</TableHead>
                    <TableHead>مقدارهای مجاز</TableHead>
                    <TableHead>سطح</TableHead>
                    <TableHead>قابل جست‌وجو</TableHead>
                    <TableHead>وضعیت</TableHead>
                    {canEdit && <TableHead>کنش</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attributes.map((attribute) => (
                    <TableRow key={attribute.id}>
                      <TableCell className="font-medium">{attribute.name}</TableCell>
                      <TableCell>فهرست</TableCell>
                      <TableCell className="max-w-56 whitespace-normal">{attribute.values.length ? attribute.values.map((value) => <Badge key={value} variant="outline" className="m-0.5">{value}</Badge>) : "—"}</TableCell>
                      <TableCell>{attribute.level === "product" ? "محصول" : "گونه"}</TableCell>
                      <TableCell>نامشخص</TableCell>
                      <TableCell><Badge variant={attribute.isActive ? "success" : "neutral"}>{attribute.isActive ? "فعال" : "غیرفعال"}</Badge></TableCell>
                      {canEdit && <TableCell><Button size="sm" variant="outline" onClick={() => setSelection({ kind: "edit", attribute })}>ویرایش</Button></TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {!canEdit && <p className="mt-4 text-caption text-muted-foreground">شما اجازه ویرایش «محصولات و گونه‌ها» را ندارید؛ این صفحه فقط برای دیدن است.</p>}
        </CardContent>
      </Card>

      {selection && (
        <AttributeForm
          key={selection.kind === "edit" ? selection.attribute.id : "new"}
          selection={selection}
          canEdit={canEdit}
          onCancel={() => setSelection(null)}
          onSaved={() => setSelection(null)}
        />
      )}
    </div>
  );
}
