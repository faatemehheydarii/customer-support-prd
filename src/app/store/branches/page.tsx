import { PageHeader } from "@/components/shared/page-header";
import { BranchesEditor, PoliciesForm } from "@/components/store/v3-forms";
import { requireStoreRole } from "@/server/auth/guards";
import { storeOf } from "@/server/store/v3";

export const dynamic = "force-dynamic";

// SCR-34 شعبه‌ها + store policies the assistant answers from (PRD-05c §5c.v3; EP-09 US-09-05, US-09-06).
export default async function BranchesPage() {
  const user = await requireStoreRole();
  const s = user.storeId ? await storeOf(user.storeId) : null;
  if (!s) return <p className="text-body">حساب شما به فروشگاهی وصل نیست.</p>;
  const canEdit = user.storeRole === "manager" || user.permissions.some((p) => p.category === "products" && p.level === "edit");
  const pol = (s.policies ?? {}) as Record<string, string>;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="شعبه‌ها و سیاست‌ها" description={s.name} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <PoliciesForm canEdit={canEdit} value={{ shipping: pol.shipping ?? "", returns: pol.returns ?? "", payment: pol.payment ?? "", supportHours: s.supportHours }} />
        <BranchesEditor canEdit={canEdit} branches={s.branches} />
      </div>
    </div>
  );
}
