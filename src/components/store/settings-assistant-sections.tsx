"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { SaveSettings, SettingsData, SettingsSection } from "./settings-types";

type Props = { settings: SettingsData; canEdit: boolean; saving: SettingsSection | null; onSave: SaveSettings };
type Feedback = Partial<Record<"capabilities" | "tone", { error?: string; success?: string }>>;

function SectionFeedback({ value }: { value?: Feedback[keyof Feedback] }) {
  return (
    <>
      {value?.error && <p role="alert" className="text-caption text-destructive">{value.error}</p>}
      {value?.success && <p role="status" className="text-caption text-primary">{value.success}</p>}
    </>
  );
}

export function SettingsAssistantSections({ settings, canEdit, saving, onSave }: Props) {
  const [capabilities, setCapabilities] = useState(settings.capabilities ?? { recommend: true, alternatives: true, rescue: true });
  const [toneStyle, setToneStyle] = useState<"formal" | "casual">(settings.toneStyle === "casual" ? "casual" : "formal");
  const [toneNote, setToneNote] = useState(settings.toneNote ?? "");
  const [feedback, setFeedback] = useState<Feedback>({});

  async function save(section: "capabilities" | "tone", title: string, patch: unknown) {
    setFeedback((current) => ({ ...current, [section]: undefined }));
    const result = await onSave(section, patch);
    setFeedback((current) => ({
      ...current,
      [section]: result.ok ? { success: `«${title}» ذخیره شد.` } : { error: result.error },
    }));
  }

  function submitCapabilities(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save("capabilities", "قابلیت‌های دستیار", { section: "capabilities", capabilities });
  }

  function submitTone(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save("tone", "لحن پاسخ", { section: "tone", toneStyle, toneNote });
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>قابلیت‌های دستیار</CardTitle>
          <CardDescription>کمک‌های خرید را جداگانه روشن یا خاموش کنید. پاسخ به پرسش‌ها، موجودی و ارجاع همیشه فعال‌اند.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submitCapabilities}>
            {([
              ["recommend", "پیشنهاد محصول"],
              ["alternatives", "پیشنهاد جایگزین"],
              ["rescue", "کمک در تردید خرید"],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-4 text-label">
                {label}
                <Switch
                  aria-label={label}
                  checked={capabilities[key]}
                  disabled={!canEdit || saving !== null}
                  onCheckedChange={(checked) => setCapabilities((current) => ({ ...current, [key]: checked }))}
                />
              </label>
            ))}
            <p className="text-caption text-muted-foreground">خاموش‌کردن این قابلیت‌ها جای توقف پاسخ خودکار را نمی‌گیرد.</p>
            <SectionFeedback value={feedback.capabilities} />
            {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "capabilities" ? "در حال ذخیره…" : "ذخیره"}</Button>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>لحن پاسخ</CardTitle>
          <CardDescription>لحن فقط بر شیوه نوشتن اثر دارد، نه بر اطلاعاتی که دستیار می‌دهد.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submitTone}>
            <label className="flex items-center gap-2 text-label">
              <input type="radio" name="tone-style" checked={toneStyle === "formal"} disabled={!canEdit || saving !== null} onChange={() => setToneStyle("formal")} />
              رسمی
            </label>
            <label className="flex items-center gap-2 text-label">
              <input type="radio" name="tone-style" checked={toneStyle === "casual"} disabled={!canEdit || saving !== null} onChange={() => setToneStyle("casual")} />
              صمیمی
            </label>
            <label className="flex flex-col gap-1.5 text-label">
              توضیح لحن (اختیاری، حداکثر ۲۰۰ نویسه)
              <Textarea aria-label="توضیح لحن" disabled={!canEdit || saving !== null} maxLength={200} value={toneNote} onChange={(event) => setToneNote(event.target.value)} />
            </label>
            <p className="rounded-md bg-muted p-3 text-caption">
              پیش‌نمایش: {toneStyle === "formal" ? "سلام، چگونه می‌توانم راهنمایی‌تان کنم؟" : "سلام، چطور می‌تونم راهنمایی‌تون کنم؟"}
            </p>
            <SectionFeedback value={feedback.tone} />
            {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "tone" ? "در حال ذخیره…" : "ذخیره"}</Button>}
          </form>
        </CardContent>
      </Card>
    </>
  );
}
