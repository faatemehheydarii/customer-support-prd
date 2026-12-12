import { revalidatePath } from "next/cache";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdminPage } from "@/app/admin/access";
import { requireAdmin } from "@/server/auth/guards";
import { markPartnerHandled, partnerRequests } from "@/server/store/v3";
import { faDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

async function handle(formData: FormData) {
  "use server";
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await markPartnerHandled(id);
  revalidatePath("/admin/partners");
}

// Partner requests from the landing «درخواست همکاری» form (PRD-05d SCR-30; DEC on form).
export default async function PartnersPage() {
  await requireAdminPage("/admin/partners");
  const rows = await partnerRequests();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="درخواست‌های همکاری" description="فروشگاه‌هایی که از صفحه اصلی فرم همکاری را پر کرده‌اند." />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>فروشگاه</TableHead>
            <TableHead>نام</TableHead>
            <TableHead>شهر</TableHead>
            <TableHead>راه تماس</TableHead>
            <TableHead>پیام</TableHead>
            <TableHead>زمان</TableHead>
            <TableHead>وضعیت</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="text-label">{r.storeName}</TableCell>
              <TableCell>{r.name}</TableCell>
              <TableCell>{r.city || "—"}</TableCell>
              <TableCell dir="ltr" className="text-end">{r.contact}</TableCell>
              <TableCell className="max-w-64 text-caption">{r.message || "—"}</TableCell>
              <TableCell className="text-caption">{faDateTime(r.createdAt)}</TableCell>
              <TableCell>
                {r.handled ? <Badge variant="success">پیگیری شد</Badge> : (
                  <form action={handle}><input type="hidden" name="id" value={r.id} /><Button size="sm" variant="outline">علامت پیگیری</Button></form>
                )}
              </TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">هنوز درخواستی نیامده است.</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  );
}
