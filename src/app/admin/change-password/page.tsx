import { AdminPasswordForm } from "@/components/admin/admin-password-form";
import { getSafeAdminNextPath } from "@/components/admin/admin-return-path";
import { requireAdminPage } from "@/app/admin/access";

export const instant = false;

export default async function AdminChangePasswordPage({
  searchParams,
}: PageProps<"/admin/change-password">) {
  const search = await searchParams;
  const nextPath = getSafeAdminNextPath(search.next);
  const admin = await requireAdminPage("/admin/change-password", true);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <AdminPasswordForm nextPath={nextPath} requiredChange={admin.mustChangePassword} />
    </main>
  );
}
