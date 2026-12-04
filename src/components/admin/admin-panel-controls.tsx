import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminLogoutButton } from "./admin-logout-button";

export function AdminPanelControls() {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-end gap-3">
      <Button asChild variant="outline">
        <Link href="/admin/change-password">تغییر رمز</Link>
      </Button>
      <AdminLogoutButton />
    </div>
  );
}
