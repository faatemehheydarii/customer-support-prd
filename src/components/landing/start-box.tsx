"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { HeadsetIcon, PackageIcon, SendHorizontalIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// L1 start box: three ways in — choose one appliance, a package, or a question about one you have (Ava, Dec 14).
// The first message is sent to /app (PRD-05d; ح۲۲). No sign-in (US-01-01).
const MODES = [
  {
    key: "choose", tab: "انتخاب وسیله", icon: SparklesIcon, button: "پیدا کن",
    placeholder: "مثلاً: ماشین ظرفشویی برای خانواده سه‌نفره، کم‌صدا، تا ۴۰ میلیون",
    examples: ["یخچال برای ۴ نفر تا ۶۰ میلیون", "سرخ‌کن کم‌حجم برای آشپزخانه کوچک", "لباسشویی کم‌صدا"],
  },
  {
    key: "bundle", tab: "پکیج با بودجه", icon: PackageIcon, button: "بچین",
    placeholder: "مثلاً: یخچال، اجاق گاز و مایکروویو برای خانه اول، تا ۱۵۰ میلیون",
    examples: ["جهیزیه کامل تا ۴۰۰ میلیون", "وسایل کوچک آشپزخانه تا ۴۰ میلیون", "یخچال و لباسشویی تا ۱۲۰ میلیون"],
  },
  {
    key: "support", tab: "سؤال یا مشکل", icon: HeadsetIcon, button: "بپرس",
    placeholder: "مثلاً: لباسشویی سامسونگ WW-90 آب را تخلیه نمی‌کند، مشکل چیه؟",
    examples: ["دمای یخچال سامسونگ RS-62 را چطور تنظیم کنم؟", "گارانتی لباسشویی ال‌جی F4-V5", "آدرس شعبه حضوری خانه‌لوکس"],
  },
] as const;

export function StartBox() {
  const router = useRouter();
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("choose");
  const [text, setText] = useState("");
  const m = MODES.find((x) => x.key === mode)!;
  const go = (q: string) => q.trim() && router.push(`/app?q=${encodeURIComponent(q.trim().slice(0, 500))}`);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="از کجا شروع کنیم؟">
        {MODES.map((x) => (
          <button key={x.key} type="button" role="tab" aria-selected={mode === x.key} onClick={() => setMode(x.key)}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-label transition-colors [&_svg]:size-4", mode === x.key ? "bg-foreground text-background" : "bg-card text-foreground ring-1 ring-foreground/10 hover:ring-foreground/30")}>
            <x.icon aria-hidden />{x.tab}
          </button>
        ))}
      </div>
      <form
        className="flex items-end gap-2 rounded-[28px] border border-foreground/10 bg-card p-2.5 shadow-md focus-within:ring-2 focus-within:ring-ring"
        onSubmit={(e) => { e.preventDefault(); go(text); }}
      >
        <label htmlFor="start-q" className="sr-only">{m.tab}</label>
        <textarea
          id="start-q"
          rows={2}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(text); } }}
          placeholder={m.placeholder}
          className="min-h-14 flex-1 resize-none bg-transparent px-3 py-2 text-body-lg outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" size="lg" disabled={!text.trim()} aria-label={m.button} className="disabled:bg-secondary disabled:text-foreground/60 disabled:opacity-100">
          <SendHorizontalIcon className="rotate-180" />
          <span className="max-sm:hidden">{m.button}</span>
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {m.examples.map((q) => (
          <button key={q} type="button" onClick={() => go(q)} className="rounded-full border border-foreground/15 bg-background/70 px-3.5 py-1.5 text-caption hover:border-foreground hover:bg-card">
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
