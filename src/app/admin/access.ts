import { redirect } from "next/navigation";
import { AccessError, requireAdmin } from "@/server/auth/guards";
import { getSafeAdminNextPath } from "@/components/admin/admin-return-path";

export async function requireAdminPage(returnTo: string, allowPasswordChange = false) {
  let user;
  try {
    user = await requireAdmin();
  } catch (error) {
    if (!(error instanceof AccessError)) throw error;
    if (error.status === 401) {
      redirect(`/admin/login?next=${encodeURIComponent(getSafeAdminNextPath(returnTo))}`);
    }
    redirect("/admin/access-denied");
  }

  if (user.mustChangePassword && !allowPasswordChange) {
    redirect(`/admin/change-password?next=${encodeURIComponent(getSafeAdminNextPath(returnTo))}`);
  }

  return user;
}
