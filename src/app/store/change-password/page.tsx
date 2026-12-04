import { StorePasswordForm } from "@/components/store/store-password-form";
import { safeNext } from "@/lib/panels";
import { requireStoreRole } from "@/server/auth/guards";

export const dynamic = "force-dynamic";

// W5 / ENV-34a: the store user's own password. With a temporary password this page is forced.
export default async function StoreChangePasswordPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [user, params] = await Promise.all([requireStoreRole(), searchParams]);
  const next = safeNext(params.next, "store");
  return (
    <div className="flex justify-center py-8">
      <StorePasswordForm next={next} required={user.mustChangePassword} />
    </div>
  );
}
