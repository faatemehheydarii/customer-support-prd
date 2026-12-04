import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ProductEditor } from "@/components/store/product-editor";
import type { ProductDetailData, ProductAttribute } from "@/components/store/products-types";
import { faDateTime, faNumber } from "@/lib/format";
import { requireStoreRole } from "@/server/auth/guards";
import { listAttributes, listProducts, productDetail } from "@/server/store/catalog";

export const dynamic = "force-dynamic";

type SearchParams = { productId?: string; new?: string; tab?: string; q?: string };

export default async function StoreProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [user, params] = await Promise.all([requireStoreRole(), searchParams]);
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "products" && permission.level === "edit");

  if (params.productId || params.new === "1") {
    const rawProduct = params.productId ? await productDetail(params.productId) : null;
    if (params.productId && !rawProduct) notFound();
    const rawAttributes = await listAttributes();
    const attributes: ProductAttribute[] = rawAttributes;
    const product: ProductDetailData | null = rawProduct
      ? {
          ...rawProduct,
          approved: rawProduct.approved
            ? { ...rawProduct.approved, price: rawProduct.approved.price == null ? null : Number(rawProduct.approved.price), discount: rawProduct.approved.discount == null ? null : Number(rawProduct.approved.discount) }
            : null,
          draft: rawProduct.draft
            ? { ...rawProduct.draft, price: rawProduct.draft.price == null ? null : Number(rawProduct.draft.price), discount: rawProduct.draft.discount == null ? null : Number(rawProduct.draft.discount) }
            : null,
        }
      : null;
    return <ProductEditor key={`${product?.id ?? "new"}-${product?.approved?.version ?? 0}-${product?.draft?.version ?? 0}`} product={product} attributes={attributes} canEdit={canEdit} />;
  }

  const tab = params.tab === "inactive" || params.tab === "all" ? params.tab : "active";
  const query = params.q?.trim() ?? "";
  const allProducts = await listProducts("all", query);
  const products = allProducts.filter((product) => tab === "all" || product.isActive === (tab === "active"));
  const tabs = [
    { key: "active", label: "فعال" },
    { key: "inactive", label: "غیرفعال" },
    { key: "all", label: "همه" },
  ] as const;
  const listHref = (nextTab: (typeof tabs)[number]["key"]) => {
    const search = new URLSearchParams();
    search.set("tab", nextTab);
    if (query) search.set("q", query);
    return `/store/products?${search.toString()}`;
  };

  return (
    <div>
      <PageHeader
        title="محصولات و گونه‌ها"
        actions={canEdit ? <Button asChild><Link href="/store/products?new=1"><PlusIcon />افزودن محصول</Link></Button> : undefined}
      />
      <form method="get" action="/store/products" className="mb-4 flex flex-wrap items-center gap-2">
        <input type="hidden" name="tab" value={tab} />
        <Input aria-label="جست‌وجوی نام محصول" name="q" defaultValue={query} placeholder="جست‌وجوی نام محصول" className="max-w-sm" />
        <Button type="submit" variant="outline">جست‌وجو</Button>
      </form>
      <nav aria-label="وضعیت محصولات" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <Button key={item.key} asChild variant={tab === item.key ? "secondary" : "outline"} size="sm">
            <Link href={listHref(item.key)} aria-current={tab === item.key ? "page" : undefined}>{item.label}</Link>
          </Button>
        ))}
      </nav>
      {products.length === 0 ? (
        allProducts.length === 0 && !query ? (
          <div className="flex flex-col items-start gap-4">
            <EmptyState title="هنوز محصولی ثبت نشده است." />
            {canEdit && <Button asChild><Link href="/store/products?new=1"><PlusIcon />افزودن محصول</Link></Button>}
          </div>
        ) : (
          <EmptyState title={query ? "محصولی با این جست‌وجو پیدا نشد." : tab === "active" ? "محصول فعالی ثبت نشده است." : "محصولی در این فهرست نیست."} />
        )
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>نام محصول</TableHead>
                <TableHead>شمار گونه‌ها</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>آخرین تأیید</TableHead>
                <TableHead>تغییرات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <Link href={`/store/products?productId=${encodeURIComponent(product.id)}`} className="text-primary hover:underline">{product.name || "بدون نام"}</Link>
                  </TableCell>
                  <TableCell className="tabular-nums">{faNumber(product.variantCount)}</TableCell>
                  <TableCell><Badge variant={product.isActive ? "success" : "neutral"}>{product.isActive ? "فعال" : "غیرفعال"}</Badge></TableCell>
                  <TableCell>{product.lastApprovedAt ? faDateTime(product.lastApprovedAt) : "—"}</TableCell>
                  <TableCell>
                    {product.pendingApproval ? (
                      <div className="flex flex-col items-start gap-1">
                        <Badge variant="outline">منتظر تأیید</Badge>
                        <span className="text-caption text-muted-foreground">تا تأیید نشود، دستیار از آن استفاده نمی‌کند</span>
                      </div>
                    ) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
