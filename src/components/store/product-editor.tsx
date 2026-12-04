"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, ExternalLinkIcon } from "lucide-react";
import { toast } from "sonner";
import { ProductVariants } from "@/components/store/product-variants";
import type { ProductAttribute, ProductDetailData } from "@/components/store/products-types";
import { ProductImages } from "@/components/shared/product-images";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faDateTime, faNumber } from "@/lib/format";
import { saveProductAction } from "@/app/store/products/actions";

const LEAVE_PROMPT = "تغییرات ذخیره نشده‌اند. صفحه را ترک می‌کنید؟";

function numberValue(value: string): number | null {
  const normalized = value.trim()
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[٬,٪%]/g, "");
  return normalized ? Number(normalized) : null;
}

export function ProductEditor({ product, attributes, canEdit }: { product: ProductDetailData | null; attributes: ProductAttribute[]; canEdit: boolean }) {
  const router = useRouter();
  const source = product?.draft ?? product?.approved ?? null;
  const [name, setName] = useState(source?.name ?? "");
  const [values, setValues] = useState<Record<string, string[]>>(source?.attributes ?? {});
  const [price, setPrice] = useState(source?.price == null ? "" : faNumber(source.price));
  const [discount, setDiscount] = useState(source?.discount == null ? "" : faNumber(source.discount));
  const [isActive, setIsActive] = useState(source?.isActive ?? false);
  const [productDirty, setProductDirty] = useState(false);
  const [variantDirty, setVariantDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = productDirty || variantDirty;

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const confirmNavigation = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname && link.search === window.location.search) return;
      if (!window.confirm(LEAVE_PROMPT)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", confirmNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", confirmNavigation, true);
    };
  }, [dirty]);

  const save = (approve: boolean) => {
    if (!name.trim()) {
      setError("نام محصول را بنویسید.");
      return;
    }
    if (variantDirty) {
      setError("ابتدا تغییرات گونه را ذخیره یا لغو کنید.");
      return;
    }
    startTransition(async () => {
    setError(null);
    const result = await saveProductAction(
      product?.id ?? null,
      { name, attributes: values, price: numberValue(price), discount: numberValue(discount), isActive },
      approve,
      product?.approved?.version ?? null,
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setProductDirty(false);
    toast.success(approve ? "تأیید شد. از پرسش بعدی مشتری، دستیار از این اطلاعات استفاده می‌کند." : "پیش‌نویس ذخیره شد.");
    router.replace(`/store/products?productId=${encodeURIComponent(result.productId)}`);
    router.refresh();
    });
  };

  const productAttributes = attributes.filter((attribute) => attribute.isActive && attribute.level === "product");
  const version = product?.draft?.version ?? product?.approved?.version;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/store/products" className="flex w-fit items-center gap-1 text-label text-primary hover:underline">
          <ArrowRightIcon className="size-4" aria-hidden />بازگشت
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-display font-bold">{product ? source?.name || "محصول بدون نام" : "افزودن محصول"}</h1>
          {product && <Badge variant={product.approved?.isActive ? "success" : "neutral"}>{product.approved?.isActive ? "فعال" : "غیرفعال"}</Badge>}
          {version != null && <span className="text-caption text-muted-foreground">نسخه {faNumber(version)}</span>}
          {product?.draft && <Badge variant="outline">منتظر تأیید</Badge>}
        </div>
      </div>

      {product?.draft && (
        <div role="status" className="rounded-lg border border-warning bg-warning/10 p-4 text-body">
          <strong>منتظر تأیید</strong>
          <p className="text-caption text-muted-foreground">تا تأیید نشود، دستیار از آن استفاده نمی‌کند.</p>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>اطلاعات محصول</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="product-name">نام *</Label>
              <Input id="product-name" required value={name} disabled={!canEdit} onChange={(event) => { setName(event.target.value); setProductDirty(true); }} />
            </div>

            <section className="flex flex-col gap-3" aria-labelledby="product-attributes-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="product-attributes-heading" className="text-label font-semibold">ویژگی‌ها</h2>
                <Link href="/store/attributes" className="inline-flex items-center gap-1 text-caption text-primary hover:underline">
                  ویژگی‌های کاتالوگ <ExternalLinkIcon className="size-3" aria-hidden />
                </Link>
              </div>
              <p className="text-caption text-muted-foreground">ویژگی ثبت‌نشده برآورده فرض نمی‌شود.</p>
              {productAttributes.length === 0 ? (
                <p className="text-caption text-muted-foreground">ویژگی فعالی برای محصول تعریف نشده است.</p>
              ) : productAttributes.map((attribute) => (
                <fieldset key={attribute.id} disabled={!canEdit} className="flex flex-col gap-2 rounded-md border p-3">
                  <legend className="px-1 text-label">{attribute.name}</legend>
                  {attribute.values.length ? (
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      {attribute.values.map((value) => (
                        <label key={value} className="inline-flex items-center gap-2 text-body">
                          <input
                            type="checkbox"
                            checked={values[attribute.name]?.includes(value) ?? false}
                            onChange={(event) => {
                              const current = values[attribute.name] ?? [];
                              const next = event.target.checked ? [...current, value] : current.filter((item) => item !== value);
                              setValues({ ...values, [attribute.name]: next });
                              setProductDirty(true);
                            }}
                          />
                          {value}
                        </label>
                      ))}
                    </div>
                  ) : <span className="text-caption text-muted-foreground">مقداری تعریف نشده است.</span>}
                </fieldset>
              ))}
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="product-price">قیمت (تومان)</Label>
                <Input id="product-price" type="text" inputMode="numeric" value={price} disabled={!canEdit} onChange={(event) => { setPrice(event.target.value); setProductDirty(true); }} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="product-discount">تخفیف (اختیاری)</Label>
                <Input id="product-discount" type="text" inputMode="numeric" placeholder="مثلاً ۱۰٪" value={discount} disabled={!canEdit} onChange={(event) => { setDiscount(event.target.value); setProductDirty(true); }} />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-md bg-muted p-3">
              <input type="checkbox" checked={isActive} disabled={!canEdit} onChange={(event) => { setIsActive(event.target.checked); setProductDirty(true); }} />
              <span className="flex flex-col gap-1">
                <span className="text-label font-medium">{isActive ? "فعال" : "غیرفعال"}</span>
                {!isActive && <span className="text-caption text-muted-foreground">این محصول دیگر به مشتری‌ها پیشنهاد نمی‌شود.</span>}
              </span>
            </label>

            {canEdit ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" disabled={pending || variantDirty} onClick={() => save(true)}>تأیید</Button>
                <Button type="button" variant="outline" disabled={pending || variantDirty} onClick={() => save(false)}>ذخیره پیش‌نویس</Button>
              </div>
            ) : null}
            {variantDirty && <p className="text-caption text-muted-foreground">ابتدا تغییرات گونه را ذخیره یا لغو کنید.</p>}
            {error && <p role="alert" className="text-body text-destructive">{error}</p>}
          </CardContent>
        </Card>

        <ProductVariants
          productId={product?.id ?? null}
          variants={product?.variants ?? []}
          canEdit={canEdit}
          onDirtyChange={setVariantDirty}
        />
      </div>

      {product && (
        <Card>
          <CardHeader><CardTitle>تصویرها</CardTitle></CardHeader>
          <CardContent>
            {canEdit ? (
              <ProductImages productId={product.id} canEdit={canEdit} />
            ) : (
              <p className="text-caption text-muted-foreground">نمایش تصویرها برای حساب فقط‌خواندنی در این نسخه در دسترس نیست.</p>
            )}
          </CardContent>
        </Card>
      )}

      {product && (
        <Card>
          <CardHeader><CardTitle>سابقه نسخه‌ها</CardTitle></CardHeader>
          <CardContent>
            {product.history.length === 0 ? (
              <p className="text-body text-muted-foreground">نسخه‌ای تأیید نشده است.</p>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>نسخه</TableHead><TableHead>زمان</TableHead><TableHead>عامل</TableHead></TableRow></TableHeader>
                <TableBody>
                  {product.history.map((item) => (
                    <TableRow key={item.version}>
                      <TableCell className="tabular-nums">{faNumber(item.version)}</TableCell>
                      <TableCell>{faDateTime(item.at)}</TableCell>
                      <TableCell>{item.by}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {!canEdit && <p className="text-body text-muted-foreground">شما اجازه ویرایش «محصولات و گونه‌ها» را ندارید؛ این صفحه فقط برای دیدن است.</p>}
    </div>
  );
}
