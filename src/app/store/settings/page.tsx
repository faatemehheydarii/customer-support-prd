import { PageHeader } from "@/components/shared/page-header";
import { StoreSettingsEditor } from "@/components/store/settings-editor";
import { requireStoreRole } from "@/server/auth/guards";
import { getSettings } from "@/server/store/settings";

export const dynamic = "force-dynamic";

function remainingDays(endsAt: string | null | undefined) {
  return endsAt ? Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 86_400_000)) : null;
}

export default async function StoreSettingsPage() {
  const user = await requireStoreRole();
  const settings = await getSettings(user.storeRole === "manager");
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "settings" && permission.level === "edit");
  const daysRemaining = remainingDays(settings.subscription?.endsAt);

  return (
    <div className="space-y-6">
      <PageHeader title="تنظیمات فروشگاه" />
      <StoreSettingsEditor settings={settings} canEdit={canEdit} daysRemaining={daysRemaining} />
    </div>
  );
}
