"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { faNumber } from "@/lib/format";
import type { SaveSettings, SettingsData, SettingsSection } from "./settings-types";

type Props = { settings: SettingsData; canEdit: boolean; saving: SettingsSection | null; onSave: SaveSettings };
type Feedback = Partial<Record<"threshold" | "response" | "contact", { error?: string; success?: string }>>;
const NEXT_WORKING_TIME = "از آغاز ساعت کاری بعدی";

function SectionFeedback({ value }: { value?: Feedback[keyof Feedback] }) {
  return (
    <>
      {value?.error && <p role="alert" className="text-caption text-destructive">{value.error}</p>}
      {value?.success && <p role="status" className="text-caption text-primary">{value.success}</p>}
    </>
  );
}

export function SettingsCoreSections({ settings, canEdit, saving, onSave }: Props) {
  const [feedback, setFeedback] = useState<Feedback>({});
  const [threshold, setThreshold] = useState<number | "">(settings.freshnessThresholdMinutes ?? "");
  const responseIsStandard = !settings.responseTimeText || settings.responseTimeText.includes("ساعت کاری بعدی");
  const [responseMode, setResponseMode] = useState<"next" | "custom">(responseIsStandard ? "next" : "custom");
  const [responseCustom, setResponseCustom] = useState(responseIsStandard ? "" : settings.responseTimeText ?? "");
  const [altContact, setAltContact] = useState(settings.altContactText ?? "");

  async function save(section: "threshold" | "response" | "contact", title: string, patch: unknown) {
    setFeedback((current) => ({ ...current, [section]: undefined }));
    const result = await onSave(section, patch);
    setFeedback((current) => ({
      ...current,
      [section]: result.ok ? { success: `«${title}» ذخیره شد.` } : { error: result.error },
    }));
  }

  function submitThreshold(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (threshold === "") {
      setFeedback((current) => ({ ...current, threshold: { error: "آستانه باید بین ۱۵ تا ۶۰ دقیقه باشد." } }));
      return;
    }
    const previous = settings.freshnessThresholdMinutes == null ? "تنظیم‌نشده" : `${faNumber(settings.freshnessThresholdMinutes)} دقیقه`;
    if (!window.confirm(`آستانه از ${previous} به ${faNumber(threshold)} دقیقه تغییر می‌کند و از پرسش بعدی مشتری اعمال می‌شود. ادامه می‌دهید؟`)) return;
    void save("threshold", "آستانه اعتبار", { section: "threshold", freshnessThresholdMinutes: threshold });
  }

  function submitResponse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const responseTimeText = responseMode === "next" ? NEXT_WORKING_TIME : responseCustom.trim();
    if (!responseTimeText) {
      setFeedback((current) => ({ ...current, response: { error: "متن زمان پاسخ را بنویسید." } }));
      return;
    }
    void save("response", "زمان پاسخ", { section: "response", responseTimeText });
  }

  function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!altContact.trim()) {
      setFeedback((current) => ({ ...current, contact: { error: "مسیر تماس جایگزین را بنویسید." } }));
      return;
    }
    void save("contact", "مسیر تماس جایگزین", { section: "contact", altContactText: altContact });
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>آستانه اعتبار موجودی</CardTitle>
          <CardDescription>اطلاعات موجودی تا چند دقیقه پس از آخرین تأیید معتبر است؟</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submitThreshold}>
            <label className="flex max-w-sm flex-col gap-1.5 text-label">
              آستانه
              <span className="flex items-center gap-2">
                <Input
                  aria-label="آستانه اعتبار موجودی به دقیقه"
                  disabled={!canEdit || saving !== null}
                  inputMode="numeric"
                  type="number"
                  value={threshold}
                  onChange={(event) => setThreshold(event.target.value === "" ? "" : Number(event.target.value))}
                />
                <span className="shrink-0">دقیقه</span>
              </span>
            </label>
            <SectionFeedback value={feedback.threshold} />
            {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "threshold" ? "در حال ذخیره…" : "ذخیره"}</Button>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>زمان پاسخ خارج از ساعات</CardTitle>
          <CardDescription>زمانی را انتخاب کنید که دستیار به مشتری اعلام می‌کند.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submitResponse}>
            <label className="flex items-center gap-2 text-label">
              <input type="radio" name="response-mode" checked={responseMode === "next"} disabled={!canEdit || saving !== null} onChange={() => setResponseMode("next")} />
              از آغاز ساعت کاری بعدی
            </label>
            <label className="flex items-center gap-2 text-label">
              <input type="radio" name="response-mode" checked={responseMode === "custom"} disabled={!canEdit || saving !== null} onChange={() => setResponseMode("custom")} />
              متن کوتاه
            </label>
            {responseMode === "custom" && (
              <Input
                aria-label="متن زمان پاسخ"
                disabled={!canEdit || saving !== null}
                maxLength={160}
                value={responseCustom}
                onChange={(event) => setResponseCustom(event.target.value)}
              />
            )}
            <div className="rounded-md bg-muted p-3 text-caption">
              پیش‌نمایش: درخواستتان ثبت شد. الان خارج از ساعت کاری پشتیبانی هستیم؛ {responseMode === "next" ? NEXT_WORKING_TIME : responseCustom || "…"} همین‌جا پاسخ می‌دهیم.
            </div>
            <SectionFeedback value={feedback.response} />
            {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "response" ? "در حال ذخیره…" : "ذخیره"}</Button>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>مسیر تماس جایگزین</CardTitle>
          <CardDescription>اگر ثبت درخواست پشتیبانی با خطا روبه‌رو شود، این راه تماس به مشتری نشان داده می‌شود.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!altContact.trim() && <p role="alert" className="text-caption text-destructive">مسیر تماس جایگزین تنظیم نشده است. اگر ثبت درخواستی شکست بخورد، مشتری راه دیگری برای تماس نخواهد داشت.</p>}
          <form className="space-y-4" onSubmit={submitContact}>
            <label className="flex flex-col gap-1.5 text-label">
              متن کوتاه
              <Textarea aria-label="مسیر تماس جایگزین" disabled={!canEdit || saving !== null} maxLength={200} value={altContact} onChange={(event) => setAltContact(event.target.value)} />
            </label>
            <div className="whitespace-pre-line rounded-md bg-muted p-3 text-caption">
              پیش‌نمایش: {altContact.trim() ? `متأسفانه الان نتوانستم درخواستتان را ثبت کنم. برای پیگیری می‌توانید از این راه با فروشگاه تماس بگیرید:\n${altContact}\nیا چند دقیقه بعد دوباره امتحان کنید.` : "متأسفانه الان نتوانستم درخواستتان را ثبت کنم. لطفاً چند دقیقه بعد دوباره امتحان کنید."}
            </div>
            <SectionFeedback value={feedback.contact} />
            {canEdit && <Button type="submit" disabled={saving !== null}>{saving === "contact" ? "در حال ذخیره…" : "ذخیره"}</Button>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>منطقه زمانی</CardTitle>
          <CardDescription>منطقه زمانی فعلی فروشگاه</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <p dir="ltr" className="w-fit rounded bg-muted px-3 py-2 font-mono text-body">{settings.timezone}</p>
          <p className="text-caption text-muted-foreground">ویرایش این مقدار تا آماده‌شدن فیلد مربوط در سرویس تنظیمات در دسترس نیست.</p>
        </CardContent>
      </Card>
    </>
  );
}
