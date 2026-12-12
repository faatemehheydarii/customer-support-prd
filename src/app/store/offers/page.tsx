import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireStoreRole } from "@/server/auth/guards";
import { listOffers } from "@/server/store/v3";
import { faMinutesAgo, faPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const FILTERS = [["all", "همه"], ["stale", "قدیمی"], ["out_of_stock", "ناموجود"]] as const;

// SCR-21 v3 «پیشنهادهای فروش» — read-only; changes come from the data source (PRD-05c §5c.v3; US-09-01).
export default async function OffersPage({ searchParams }: { searchParams: Promise<{ filter?: string; q?: string }> }) {
  const user = await requireStoreRole();
  const sp = await searchParams;
  const filter = (FILTERS.find(([k]) => k === sp.filter)?.[0] ?? "all") as "all" | "stale" | "out_of_stock";
  const q = (sp.q ?? "").slice(0, 60);
  const rows = user.storeId ? await listOffers(user.storeId, filter, q) : [];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="پیشنهادهای فروش" description="قیمت، موجودی و شرایط فروشگاه شما برای هر محصول، همان‌طور که از منبع داده آمده است. برای تغییر، منبع داده را به‌روز کنید." />
      <form className="flex flex-wrap items-center gap-2">
        {FILTERS.map(([k, label]) => (
          <Link key={k} href={`/store/offers?filter=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={cn("rounded-full border px-3 py-1 text-caption", filter === k ? "border-primary bg-primary text-primary-foreground" : "hover:font-bold")}>{label}</Link>
        ))}
        <input type="hidden" name="filter" value={filter} />
        <input name="q" defaultValue={q} placeholder="جست‌وجوی نام یا مدل" aria-label="جست‌وجوی نام یا مدل" className="h-9 min-w-48 rounded-md border border-input bg-background px-3 text-caption" />
      </form>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>محصول</TableHead>
            <TableHead>دسته</TableHead>
            <TableHead>قیمت</TableHead>
            <TableHead>موجودی</TableHead>
            <TableHead>گارانتی</TableHead>
            <TableHead>به‌روزرسانی</TableHead>
            <TableHead>لینک</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((o) => (
            <TableRow key={o.id}>
              <TableCell><div className="flex flex-col"><span className="text-label">{o.product}</span><span className="text-caption text-muted-foreground" dir="ltr">{o.model}</span></div></TableCell>
              <TableCell>{o.category}</TableCell>
              <TableCell>{o.price !== null ? faPrice(o.price) : "—"}</TableCell>
              <TableCell>
                {o.stale ? <Badge variant="warning">نامشخص (قدیمی)</Badge> : o.availability === "in_stock" ? <Badge variant="success">موجود</Badge> : o.availability === "out_of_stock" ? <Badge variant="danger">ناموجود</Badge> : <Badge variant="neutral">نامعلوم</Badge>}
              </TableCell>
              <TableCell className="text-caption">{o.warranty ?? "—"}</TableCell>
              <TableCell className="text-caption">{o.updatedAt ? faMinutesAgo(o.updatedAt) : "—"}</TableCell>
              <TableCell>{o.urlBroken ? <Badge variant="danger">خراب</Badge> : <a href={o.url} target="_blank" rel="noopener noreferrer" className="text-caption text-primary hover:font-bold">باز کردن</a>}</TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">موردی نیست.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}
