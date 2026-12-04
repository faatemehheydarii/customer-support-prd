"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { SaveSettings, SettingsData, SettingsSection } from "./settings-types";

type Props = { settings: SettingsData; canEdit: boolean; saving: SettingsSection | null; onSave: SaveSettings };
type DayKey = keyof SettingsData["workingHours"];
const DAYS: { key: DayKey; label: string }[] = [
  { key: "6", label: "شنبه" },
  { key: "7", label: "یکشنبه" },
  { key: "1", label: "دوشنبه" },
  { key: "2", label: "سه‌شنبه" },
  { key: "3", label: "چهارشنبه" },
  { key: "4", label: "پنجشنبه" },
  { key: "5", label: "جمعه" },
];

export function SettingsWorkingHours({ settings, canEdit, saving, onSave }: Props) {
  const [hours, setHours] = useState<SettingsData["workingHours"]>(() => ({
    "1": settings.workingHours["1"] ?? null,
    "2": settings.workingHours["2"] ?? null,
    "3": settings.workingHours["3"] ?? null,
    "4": settings.workingHours["4"] ?? null,
    "5": settings.workingHours["5"] ?? null,
    "6": settings.workingHours["6"] ?? null,
    "7": settings.workingHours["7"] ?? null,
  }));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const result = await onSave("hours", { section: "hours", workingHours: hours });
    if (!result.ok) setError(result.error);
    else setSuccess("«ساعات کاری» ذخیره شد.");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>ساعات کاری</CardTitle>
        <CardDescription>ساعت‌ها به وقت فروشگاه هستند. اگر هیچ روزی تنظیم نشود، به مشتری زمان پاسخی گفته نمی‌شود.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          <div className="divide-y">
            {DAYS.map((day) => {
              const range = hours[day.key] ?? null;
              return (
                <div key={day.key} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="w-20 text-label">{day.label}</span>
                  <Switch
                    aria-label={`${day.label} باز`}
                    checked={Boolean(range)}
                    disabled={!canEdit || saving !== null}
                    onCheckedChange={(open) => setHours((current) => ({
                      ...current,
                      [day.key]: open ? current[day.key] ?? ["09:00", "17:00"] : null,
                    }))}
                  />
                  <span className="w-14 text-caption">{range ? "باز" : "تعطیل"}</span>
                  {range && (
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-caption">
                        از
                        <Input
                          aria-label={`${day.label} ساعت شروع`}
                          className="w-32"
                          disabled={!canEdit || saving !== null}
                          type="time"
                          value={range[0]}
                          onChange={(event) => setHours((current) => ({
                            ...current,
                            [day.key]: [event.target.value, current[day.key]?.[1] ?? "17:00"],
                          }))}
                        />
                      </label>
                      <label className="flex items-center gap-2 text-caption">
                        تا
                        <Input
                          aria-label={`${day.label} ساعت پایان`}
                          className="w-32"
                          disabled={!canEdit || saving !== null}
                          type="time"
                          value={range[1]}
                          onChange={(event) => setHours((current) => ({
                            ...current,
                            [day.key]: [current[day.key]?.[0] ?? "09:00", event.target.value],
                          }))}
                        />
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {error && <p role="alert" className="text-caption text-destructive">{error}</p>}
          {success && <p role="status" className="text-caption text-primary">{success}</p>}
          {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "hours" ? "در حال ذخیره…" : "ذخیره"}</Button>}
        </form>
      </CardContent>
    </Card>
  );
}
