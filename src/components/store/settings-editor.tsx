"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { faDate, faNumber } from "@/lib/format";
import { saveStoreSettingAction } from "@/app/store/settings/actions";
import { SettingsAssistantSections } from "./settings-assistant-sections";
import { SettingsCoreSections } from "./settings-core-sections";
import { SettingsWorkingHours } from "./settings-working-hours";
import type { SaveSettings, SettingsData, SettingsSection } from "./settings-types";

export function StoreSettingsEditor({ settings, canEdit, daysRemaining }: { settings: SettingsData; canEdit: boolean; daysRemaining: number | null }) {
  const [rowVersion, setRowVersion] = useState(settings.rowVersion);
  const [saving, setSaving] = useState<SettingsSection | null>(null);

  const save: SaveSettings = async (section, patch) => {
    if (!canEdit) return { ok: false, error: "برای ویرایش به مجوز «تنظیمات» نیاز دارید." };
    if (saving) return { ok: false, error: "ذخیره دیگری در حال انجام است." };
    setSaving(section);
    try {
      const result = await saveStoreSettingAction(patch, rowVersion);
      if (!result.ok) return result;
      setRowVersion(result.rowVersion);
      return { ok: true };
    } catch {
      return { ok: false, error: "ذخیره تنظیمات انجام نشد. دوباره تلاش کنید." };
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      {!canEdit && <p className="rounded-md border bg-muted p-3 text-caption">تنظیمات فقط‌خواندنی است؛ برای ویرایش به مجوز «تنظیمات» نیاز دارید.</p>}
      <p className="text-caption text-muted-foreground">
        زمان و نام آخرین تغییر هر بخش و امکان ویرایش منطقه زمانی در سرویس تنظیمات فعلی ارائه نمی‌شود.
      </p>

      {settings.subscription && (
        <Card>
          <CardHeader>
            <CardTitle>اشتراک</CardTitle>
            <CardDescription>اطلاعات اشتراک فروشگاه</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            <span>نوع: {settings.subscription.plan === "monthly" ? "ماهانه" : settings.subscription.plan}</span>
            <span>روزهای باقی‌مانده: {daysRemaining == null ? "—" : faNumber(daysRemaining)}</span>
            <span>تاریخ پایان: {settings.subscription.endsAt ? faDate(settings.subscription.endsAt) : "—"}</span>
            <Button type="button" variant="outline" onClick={() => toast.info("تمدید در نسخه نمایشی فعال نیست؛ با تیم محصول تماس بگیرید.")}>
              تمدید اشتراک
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <SettingsCoreSections settings={settings} canEdit={canEdit} saving={saving} onSave={save} />
        <SettingsWorkingHours settings={settings} canEdit={canEdit} saving={saving} onSave={save} />
        <SettingsAssistantSections settings={settings} canEdit={canEdit} saving={saving} onSave={save} />
      </div>
    </div>
  );
}
