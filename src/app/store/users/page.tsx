import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { StaffTable } from "@/components/store/staff-table";
import { CATEGORY_INFO, type StaffRow } from "@/components/store/staff-types";
import { requireStoreManagerPage } from "@/app/store/access";
import { listStaff } from "@/server/store/users";

export const dynamic = "force-dynamic";

// SCR-25 (US-05-04, US-05-05): manager only.
export default async function StoreUsersPage() {
  await requireStoreManagerPage();
  const rows = (await listStaff()) as StaffRow[];
  const hasStaff = rows.some((r) => r.role === "staff");
  const add = <Button asChild><Link href="/store/users/new"><PlusIcon />افزودن کارمند</Link></Button>;
  return (
    <div>
      <PageHeader title="کاربران و مجوزها" description="کارمندان فروشگاه و اینکه هرکدام چه بخش‌هایی را می‌توانند ویرایش کنند." actions={add} />
      <div className="mb-6 rounded-md bg-muted p-4 text-body">
        <ul className="mb-2 grid gap-1 sm:grid-cols-2">
          {CATEGORY_INFO.map((c) => <li key={c.key}><span className="text-label">{c.label}:</span> {c.help}</li>)}
        </ul>
        <p className="text-caption text-muted-foreground">بدون مجوز، کارمند همه بخش‌ها را فقط می‌بیند. «گزارش»، «اشتراک» و «کاربران و مجوزها» فقط برای مدیر است.</p>
      </div>
      {hasStaff ? <StaffTable rows={rows} /> : <EmptyState title="کارمندی تعریف نشده است" description="برای اینکه همکارانتان هم بتوانند در پنل کار کنند، کارمند اضافه کنید." action={add} />}
    </div>
  );
}
