"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { faDate, faDateTime, faNumber } from "@/lib/format";
import { saveSettingsSection, type SettingsResult } from "@/app/store/settings/actions";

// SCR-24 (PRD-05c §5c.6): subscription on top (manager only), then the sections in two columns.
// Every section has its own save, error and «آخرین تغییر» (DEC-128, DEC-311, ND-14, CR-07).

type Hours = Record<"1" | "2" | "3" | "4" | "5" | "6" | "7", [string, string] | null>;
type LastChange = { by: string; at: string } | undefined;
export type SettingsData = {
  timezone: string;
  freshnessThresholdMinutes: number | null;
  workingHours: Hours;
  responseTimeText: string | null;
  altContactText: string | null;
  capabilities: { recommend: boolean; alternatives: boolean; rescue: boolean };
  toneStyle: "formal" | "casual";
  toneNote: string | null;
  subscription?: { plan: string; endsAt: string | null; daysLeft: number | null };
  rowVersion: number;
};

// Saturday first; keys are ISO weekdays (1 = Monday).
const DAYS: [keyof Hours, string][] = [["6", "شنبه"], ["7", "یکشنبه"], ["1", "دوشنبه"], ["2", "سه‌شنبه"], ["3", "چهارشنبه"], ["4", "پنجشنبه"], ["5", "جمعه"]];
const TIMEZONE_LABELS: Record<string, string> = {
  "Asia/Tehran": "تهران (Asia/Tehran)",
  "Asia/Dubai": "دبی (Asia/Dubai)",
  "Asia/Kabul": "کابل (Asia/Kabul)",
  "Europe/Istanbul": "استانبول (Europe/Istanbul)",
  UTC: "UTC",
};
const toEn = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

export function SettingsForm({ data, canEdit, last, timezones }: { data: SettingsData; canEdit: boolean; last: Record<string, LastChange>; timezones: string[] }) {
  const router = useRouter();
  const version = useRef(data.rowVersion);
  useEffect(() => {
    version.current = data.rowVersion;
  }, [data.rowVersion]);
  const dirty = useRef(new Set<string>());
  useEffect(() => {
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty.current.size) e.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);

  /** Saves one section; returns the error text or null. */
  const save = async (name: string, key: string, payload: Parameters<typeof saveSettingsSection>[0]) => {
    const r: SettingsResult = await saveSettingsSection(payload, version.current);
    if (!r.ok) {
      toast.error(`ذخیره نشد؛ ${r.error}`);
      return r.error;
    }
    version.current = r.rowVersion;
    dirty.current.delete(key);
    toast.success(`«${name}» ذخیره شد.`);
    router.refresh();
    return null;
  };
  const markDirty = (key: string) => dirty.current.add(key);
  const common = { canEdit, save, markDirty };

  return (
    <div className="flex flex-col gap-6">
      {data.subscription && <Subscription sub={data.subscription} />}
      {!canEdit && <Alert variant="info">شما این تنظیمات را فقط می‌بینید. برای ویرایش، مدیر فروشگاه باید مجوز «تنظیمات» را به شما بدهد.</Alert>}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Threshold {...common} value={data.freshnessThresholdMinutes} last={last.freshnessThresholdMinutes} />
        <AltContact {...common} value={data.altContactText} last={last.altContactText} />
        <WorkingHours {...common} value={data.workingHours} last={last.workingHours} />
        <div className="flex flex-col gap-6">
          <ResponseTime {...common} value={data.responseTimeText} last={last.responseTimeText} />
          <Timezone {...common} value={data.timezone} options={timezones} last={last.timezone} />
        </div>
        <CapabilitiesSection {...common} value={data.capabilities} last={last.assistantCapabilities} />
        <Tone {...common} style={data.toneStyle} note={data.toneNote} last={last.toneStyle ?? last.toneNote} />
      </div>
    </div>
  );
}

type Common = {
  canEdit: boolean;
  save: (name: string, key: string, payload: Parameters<typeof saveSettingsSection>[0]) => Promise<string | null>;
  markDirty: (key: string) => void;
};

function Section({ title, description, last, children, onSave, canEdit, pending, error }: {
  title: string;
  description?: string;
  last: LastChange;
  children: React.ReactNode;
  onSave: () => void;
  canEdit: boolean;
  pending: boolean;
  error: string | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {children}
        {error && <p className="text-caption text-destructive" aria-live="polite">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-caption text-muted-foreground">{last ? `آخرین تغییر: ${last.by}، ${faDateTime(last.at)}` : "هنوز تغییری ثبت نشده"}</span>
          {canEdit && <Button onClick={onSave} disabled={pending}>ذخیره</Button>}
        </div>
      </CardContent>
    </Card>
  );
}

function useSection(common: Common, name: string, key: string) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (payload: Parameters<typeof saveSettingsSection>[0], check?: () => string | null) =>
    start(async () => {
      const local = check?.() ?? null;
      if (local) {
        setError(local);
        toast.error(`ذخیره نشد؛ ${local}`);
        return;
      }
      setError(await common.save(name, key, payload));
    });
  const touch = () => {
    setError(null);
    common.markDirty(key);
  };
  return { pending, error, run, touch };
}

function Subscription({ sub }: { sub: NonNullable<SettingsData["subscription"]> }) {
  const days = sub.daysLeft;
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div className="flex flex-col gap-1">
          <span className="text-title font-semibold">اشتراک {sub.plan === "monthly" ? "ماهانه" : sub.plan}</span>
          <span className="text-caption text-muted-foreground">فقط مدیر فروشگاه این بخش را می‌بیند. پرداخت در نسخه نمایشی فعال نیست.</span>
        </div>
        <div className="flex items-center gap-6">
          {days !== null && (
            <div className="flex flex-col items-center">
              <span className="text-display font-bold text-primary">{faNumber(days)}</span>
              <span className="text-caption text-muted-foreground">روز باقی‌مانده</span>
            </div>
          )}
          {sub.endsAt && <span className="text-body">پایان: {faDate(sub.endsAt)}</span>}
          <Button variant="outline" onClick={() => toast.info("تمدید در نسخه نمایشی فعال نیست؛ با تیم محصول تماس بگیرید.")}>تمدید اشتراک</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Threshold({ value, last, ...common }: Common & { value: number | null; last: LastChange }) {
  const name = "آستانه اعتبار موجودی";
  const s = useSection(common, name, "threshold");
  const [text, setText] = useState(value === null ? "" : String(value));
  const parse = () => {
    const n = Number(toEn(text.trim()));
    return text.trim() === "" ? null : n;
  };
  return (
    <Section
      title={name}
      description="اگر موجودی یک گونه دیرتر از این مدت تأیید شده باشد، دستیار درباره‌ی موجودی آن قطعی جواب نمی‌دهد."
      last={last}
      canEdit={common.canEdit}
      pending={s.pending}
      error={s.error}
      onSave={() =>
        s.run({ section: "threshold", value: parse() }, () => {
          const n = parse();
          if (n === null) return "آستانه را بنویسید.";
          if (!Number.isInteger(n) || n < 15 || n > 60) return "آستانه باید عددی بین ۱۵ تا ۶۰ دقیقه باشد.";
          return null;
        })
      }
    >
      {value === null && <Alert variant="warning">آستانه اعتبار هنوز تنظیم نشده است؛ تا تنظیم نشود، دستیار موجودی را قطعی اعلام نمی‌کند.</Alert>}
      <div className="flex items-center gap-2">
        <Label htmlFor="threshold" className="sr-only">{name}</Label>
        <Input
          id="threshold"
          inputMode="numeric"
          className="w-28"
          value={text}
          disabled={!common.canEdit}
          aria-invalid={Boolean(s.error)}
          onChange={(e) => {
            setText(e.target.value);
            s.touch();
          }}
        />
        <span className="text-body text-muted-foreground">دقیقه</span>
      </div>
    </Section>
  );
}

function WorkingHours({ value, last, ...common }: Common & { value: Hours; last: LastChange }) {
  const name = "ساعات کاری";
  const s = useSection(common, name, "hours");
  const [hours, setHours] = useState<Hours>(() => ({ ...{ "1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null }, ...value }));
  const set = (key: keyof Hours, v: [string, string] | null) => {
    setHours((h) => ({ ...h, [key]: v }));
    s.touch();
  };
  return (
    <Section
      title={name}
      description="اگر هیچ روزی تنظیم نشود، به مشتری زمان پاسخی گفته نمی‌شود."
      last={last}
      canEdit={common.canEdit}
      pending={s.pending}
      error={s.error}
      onSave={() =>
        s.run({ section: "hours", value: hours }, () => {
          for (const [, r] of Object.entries(hours)) if (r && !(r[0] && r[1] && r[0] < r[1])) return "ساعت پایان باید بعد از ساعت شروع باشد.";
          return null;
        })
      }
    >
      <div className="flex flex-col divide-y">
        {DAYS.map(([key, label]) => {
          const r = hours[key];
          return (
            <div key={key} className="flex min-h-12 flex-wrap items-center gap-3 py-2">
              <span className="w-20 text-label">{label}</span>
              <Switch checked={Boolean(r)} disabled={!common.canEdit} aria-label={`${label} باز است`} onCheckedChange={(on) => set(key, on ? ["09:00", "18:00"] : null)} />
              <span className="w-12 text-caption text-muted-foreground">{r ? "باز" : "تعطیل"}</span>
              {r && (
                <div className="flex items-center gap-2 text-body">
                  از
                  <Input type="time" dir="ltr" className="w-28" value={r[0]} disabled={!common.canEdit} aria-label={`${label} از ساعت`} onChange={(e) => set(key, [e.target.value, r[1]])} />
                  تا
                  <Input type="time" dir="ltr" className="w-28" value={r[1]} disabled={!common.canEdit} aria-label={`${label} تا ساعت`} onChange={(e) => set(key, [r[0], e.target.value])} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function ResponseTime({ value, last, ...common }: Common & { value: string | null; last: LastChange }) {
  const name = "زمان پاسخ خارج از ساعات کاری";
  const s = useSection(common, name, "responseTime");
  const [mode, setMode] = useState<"next" | "text">(value ? "text" : "next");
  const [text, setText] = useState(value ?? "");
  const preview = mode === "next" ? "همکاران ما از آغاز ساعت کاری بعدی پاسخ می‌دهند." : `همکاران ما ${text.trim() || "…"} پاسخ می‌دهند.`;
  return (
    <Section
      title={name}
      last={last}
      canEdit={common.canEdit}
      pending={s.pending}
      error={s.error}
      onSave={() =>
        s.run({ section: "responseTime", value: mode === "next" ? null : text }, () => (mode === "text" && !text.trim() ? "متن کوتاه را بنویسید." : null))
      }
    >
      <RadioGroup
        value={mode}
        disabled={!common.canEdit}
        onValueChange={(v) => {
          setMode(v as "next" | "text");
          s.touch();
        }}
      >
        <label className="flex items-center gap-2 text-body"><RadioGroupItem value="next" />از آغاز ساعت کاری بعدی</label>
        <label className="flex items-center gap-2 text-body"><RadioGroupItem value="text" />متن کوتاه</label>
      </RadioGroup>
      {mode === "text" && (
        <Input
          value={text}
          maxLength={120}
          disabled={!common.canEdit}
          placeholder="مثلاً: تا ۲ ساعت بعد"
          aria-label="متن کوتاه زمان پاسخ"
          onChange={(e) => {
            setText(e.target.value);
            s.touch();
          }}
        />
      )}
      <div className="rounded-md bg-muted p-3 text-body"><span className="text-caption text-muted-foreground">پیش‌نمایش پیام مشتری: </span>{preview}</div>
    </Section>
  );
}

function AltContact({ value, last, ...common }: Common & { value: string | null; last: LastChange }) {
  const name = "مسیر تماس جایگزین";
  const s = useSection(common, name, "altContact");
  const [text, setText] = useState(value ?? "");
  return (
    <Section
      title={name}
      description="وقتی ثبت درخواست پشتیبانی شکست بخورد، این مسیر به مشتری گفته می‌شود."
      last={last}
      canEdit={common.canEdit}
      pending={s.pending}
      error={s.error}
      onSave={() => s.run({ section: "altContact", value: text }, () => (!text.trim() ? "مسیر تماس را بنویسید." : null))}
    >
      {!value && <Alert variant="warning">مسیر تماس جایگزین تنظیم نشده است؛ اگر ثبت درخواست مشتری شکست بخورد، راهی برای تماس به او گفته نمی‌شود.</Alert>}
      <Input
        value={text}
        maxLength={200}
        disabled={!common.canEdit}
        placeholder="مثلاً: تلفن ۰۲۱-۱۲۳۴۵۶۷۸ یا ایمیل support@example.com"
        aria-label={name}
        aria-invalid={Boolean(s.error)}
        onChange={(e) => {
          setText(e.target.value);
          s.touch();
        }}
      />
      <div className="rounded-md bg-muted p-3 text-body">
        <span className="text-caption text-muted-foreground">پیش‌نمایش پیام شکست ثبت: </span>
        درخواست شما ثبت نشد. لطفاً از این راه با ما تماس بگیرید: {text.trim() || "…"}
      </div>
    </Section>
  );
}

function Timezone({ value, options, last, ...common }: Common & { value: string; options: string[]; last: LastChange }) {
  const name = "منطقه زمانی";
  const s = useSection(common, name, "timezone");
  const [tz, setTz] = useState(value);
  return (
    <Section title={name} last={last} canEdit={common.canEdit} pending={s.pending} error={s.error} onSave={() => s.run({ section: "timezone", value: tz })}>
      <Select
        value={tz}
        disabled={!common.canEdit}
        onValueChange={(v) => {
          setTz(v);
          s.touch();
        }}
      >
        <SelectTrigger aria-label={name} className="w-64"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{TIMEZONE_LABELS[o] ?? o}</SelectItem>)}
        </SelectContent>
      </Select>
    </Section>
  );
}

function CapabilitiesSection({ value, last, ...common }: Common & { value: SettingsData["capabilities"]; last: LastChange }) {
  const name = "قابلیت‌های دستیار";
  const s = useSection(common, name, "capabilities");
  const [caps, setCaps] = useState(value);
  const rows: [keyof typeof caps, string, string][] = [
    ["recommend", "پیشنهاد محصول", "دستیار بر اساس خواسته‌ی مشتری محصول پیشنهاد می‌دهد."],
    ["alternatives", "پیشنهاد جایگزین", "وقتی گونه‌ای ناموجود است، گونه یا محصول مشابه موجود را پیشنهاد می‌دهد."],
    ["rescue", "کمک به تصمیم خرید", "به تردیدهای قیمت، مقایسه و سایز جواب می‌دهد."],
  ];
  return (
    <Section title={name} last={last} canEdit={common.canEdit} pending={s.pending} error={s.error} onSave={() => s.run({ section: "capabilities", value: caps })}>
      {rows.map(([key, label, help]) => (
        <div key={key} className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-label">{label}</span>
            <span className="text-caption text-muted-foreground">{help}</span>
          </div>
          <Switch
            checked={caps[key]}
            disabled={!common.canEdit}
            aria-label={label}
            onCheckedChange={(on) => {
              setCaps((c) => ({ ...c, [key]: on }));
              s.touch();
            }}
          />
        </div>
      ))}
    </Section>
  );
}

function Tone({ style, note, last, ...common }: Common & { style: "formal" | "casual"; note: string | null; last: LastChange }) {
  const name = "لحن پاسخ";
  const s = useSection(common, name, "tone");
  const [tone, setTone] = useState(style);
  const [text, setText] = useState(note ?? "");
  const preview = tone === "formal" ? "سلام، وقت شما بخیر. این محصول در سایز L موجود است." : "سلام! آره، این محصول توی سایز L موجوده.";
  return (
    <Section
      title={name}
      last={last}
      canEdit={common.canEdit}
      pending={s.pending}
      error={s.error}
      onSave={() => s.run({ section: "tone", value: { style: tone, note: text } }, () => (text.length > 200 ? "توضیح لحن حداکثر ۲۰۰ نویسه است." : null))}
    >
      <RadioGroup
        value={tone}
        disabled={!common.canEdit}
        className="flex gap-6"
        onValueChange={(v) => {
          setTone(v as "formal" | "casual");
          s.touch();
        }}
      >
        <label className="flex items-center gap-2 text-body"><RadioGroupItem value="formal" />رسمی</label>
        <label className="flex items-center gap-2 text-body"><RadioGroupItem value="casual" />صمیمی</label>
      </RadioGroup>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tone-note">توضیح لحن (اختیاری)</Label>
        <Textarea
          id="tone-note"
          value={text}
          maxLength={200}
          disabled={!common.canEdit}
          rows={2}
          onChange={(e) => {
            setText(e.target.value);
            s.touch();
          }}
        />
        <span className="text-caption text-muted-foreground">{faNumber(text.length)} از ۲۰۰ نویسه</span>
      </div>
      <div className="rounded-md bg-muted p-3 text-body"><span className="text-caption text-muted-foreground">پیش‌نمایش: </span>{preview}</div>
    </Section>
  );
}
