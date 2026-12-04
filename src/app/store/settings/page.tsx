import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm, type SettingsData } from "@/components/store/settings-form";
import { requireStoreRole } from "@/server/auth/guards";
import { getSettings, lastSettingChanges, TIMEZONES } from "@/server/store/settings";

export const dynamic = "force-dynamic";

// SCR-24: everyone in the store panel sees the settings; editing needs «تنظیمات» (DEC-316);
// the subscription is the manager's only (DEC-309).
export default async function StoreSettingsPage() {
  const user = await requireStoreRole();
  const isManager = user.storeRole === "manager";
  const canEdit = isManager || user.permissions.some((p) => p.category === "settings" && p.level === "edit");
  const [settings, last] = await Promise.all([getSettings(isManager), lastSettingChanges()]);
  const now = new Date();
  const data: SettingsData = {
    ...(settings as Omit<SettingsData, "subscription">),
    subscription: settings.subscription && {
      ...settings.subscription,
      daysLeft: settings.subscription.endsAt ? Math.max(0, Math.ceil((new Date(settings.subscription.endsAt).getTime() - now.getTime()) / 86_400_000)) : null,
    },
  };
  return (
    <div>
      <PageHeader title="تنظیمات" />
      <SettingsForm data={data} canEdit={canEdit} last={last} timezones={TIMEZONES} />
    </div>
  );
}
