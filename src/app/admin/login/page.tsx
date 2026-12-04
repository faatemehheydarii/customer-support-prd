import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getSafeAdminNextPath } from "@/components/admin/admin-return-path";
import { currentUser } from "@/server/auth/guards";

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const search = await searchParams;
  const nextPath = getSafeAdminNextPath(search.next);
  const user = await currentUser();

  if (user?.isSupportAdmin) {
    if (user.mustChangePassword) {
      redirect(`/admin/change-password?next=${encodeURIComponent(nextPath)}`);
    }
    redirect(nextPath);
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <AdminLoginForm nextPath={nextPath} />
    </main>
  );
}
