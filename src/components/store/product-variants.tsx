"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { saveVariantAction } from "@/app/store/products/actions";
import type { ProductVariant } from "@/components/store/products-types";
import { STOCK_RESULTS } from "@/contracts/enums";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Props = {
  productId: string | null;
  variants: ProductVariant[];
  canEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
};

export function ProductVariants({ productId, variants, canEdit, onDirtyChange }: Props) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const setChanged = () => {
    setDirty(true);
    onDirtyChange(true);
  };

  const edit = (variant: ProductVariant) => {
    setEditingId(variant.id);
    setAdding(false);
    setColor(variant.color);
    setSize(variant.size);
    setIsActive(variant.isActive);
    setDirty(false);
    onDirtyChange(false);
    setError(null);
  };

  const cancel = () => {
    setEditingId(null);
    setAdding(false);
    setDirty(false);
    onDirtyChange(false);
    setError(null);
  };

  const save = (variantId: string | null) => {
    if (!productId) return;
    startTransition(async () => {
      setError(null);
      const result = await saveVariantAction(productId, variantId, { color, size, isActive });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDirty(false);
      onDirtyChange(false);
      setAdding(false);
      setEditingId(null);
      toast.success(variantId ? "گونه ذخیره شد." : "گونه تازه اضافه شد؛ تا موجودی تأییدشده نداشته باشد فعال نمی‌شود.");
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <CardTitle>گونه‌ها</CardTitle>
        {canEdit && productId && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || dirty}
            onClick={() => { setAdding(true); setEditingId(null); setColor(""); setSize(""); setIsActive(false); setDirty(false); onDirtyChange(false); setError(null); }}
          >
            <PlusIcon />افزودن گونه
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!productId ? (
          <p className="text-body text-muted-foreground">ابتدا محصول را ذخیره کنید تا بتوانید گونه‌های آن را اضافه کنید.</p>
        ) : variants.length === 0 && !adding ? (
          <p className="text-body text-muted-foreground">گونه‌ای ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow><TableHead>سایز</TableHead><TableHead>رنگ</TableHead><TableHead>وضعیت</TableHead><TableHead>موجودی</TableHead><TableHead>کنش</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {variants.map((variant) => editingId === variant.id ? (
                  <TableRow key={variant.id}>
                    <TableCell><Input aria-label="سایز گونه" value={size} disabled={pending} onChange={(event) => { setSize(event.target.value); setChanged(); }} /></TableCell>
                    <TableCell><Input aria-label="رنگ گونه" value={color} disabled={pending} onChange={(event) => { setColor(event.target.value); setChanged(); }} /></TableCell>
                    <TableCell>
                      <label className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={isActive} disabled={pending || (!variant.hasInventory && !isActive)} onChange={(event) => { setIsActive(event.target.checked); setChanged(); }} />
                        {isActive ? "فعال" : "غیرفعال"}
                      </label>
                      {!variant.hasInventory && !isActive && <span className="mt-1 block max-w-40 text-caption text-muted-foreground">اول موجودی این گونه را ثبت و تأیید کنید.</span>}
                    </TableCell>
                    <TableCell><Badge variant="outline">{STOCK_RESULTS[variant.stock]}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Button type="button" size="sm" disabled={pending || !size.trim() || !color.trim()} onClick={() => save(variant.id)}>ذخیره</Button>
                        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={cancel}>انصراف</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow key={variant.id}>
                    <TableCell>{variant.size || "—"}</TableCell>
                    <TableCell>{variant.color || "—"}</TableCell>
                    <TableCell><Badge variant={variant.isActive ? "success" : "neutral"}>{variant.isActive ? "فعال" : "غیرفعال"}</Badge></TableCell>
                    <TableCell><Badge variant="outline">{STOCK_RESULTS[variant.stock]}</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        {canEdit && <Button type="button" size="sm" variant="ghost" disabled={pending || dirty} onClick={() => edit(variant)}>ویرایش</Button>}
                        <Button asChild size="sm" variant="link"><Link href={`/store/inventory/${encodeURIComponent(variant.id)}`}>اصلاح موجودی</Link></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {adding && (
                  <TableRow>
                    <TableCell><Input aria-label="سایز گونه تازه" value={size} disabled={pending} onChange={(event) => { setSize(event.target.value); setChanged(); }} /></TableCell>
                    <TableCell><Input aria-label="رنگ گونه تازه" value={color} disabled={pending} onChange={(event) => { setColor(event.target.value); setChanged(); }} /></TableCell>
                    <TableCell><Badge variant="outline">غیرفعال</Badge></TableCell>
                    <TableCell><Badge variant="outline">نامشخص</Badge></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Button type="button" size="sm" disabled={pending || !size.trim() || !color.trim()} onClick={() => save(null)}>افزودن</Button>
                        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={cancel}>انصراف</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        {error && <p role="alert" className="text-body text-destructive">{error}</p>}
        <p className="text-caption text-muted-foreground">ستون موجودی نتیجه فعلی بررسی اعتبار است؛ «نامشخص» یعنی دستیار درباره این گونه جواب قطعی نمی‌دهد. گونه تازه تا موجودی تأییدشده نداشته باشد فعال نمی‌شود. تغییر سایز یا رنگ پس از ذخیره روی دادهٔ دستیار اثر می‌گذارد.</p>
        {!canEdit && <p className="text-caption text-muted-foreground">این فهرست فقط‌خواندنی است.</p>}
        {dirty && <span className="sr-only" aria-live="polite">تغییرات ذخیره‌نشده دارید.</span>}
      </CardContent>
    </Card>
  );
}
