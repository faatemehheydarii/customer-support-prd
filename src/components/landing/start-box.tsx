"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SendHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const EXAMPLES = ["یخچال برای خانواده ۴ نفره تا ۶۰ میلیون", "سرخ‌کن کم‌حجم برای آشپزخانه کوچک", "لباسشویی کم‌صدا"];

/** L1 start box: the first message is written here and sent to /app (PRD-05d; ح۲۲). No sign-in (US-01-01). */
export function StartBox() {
  const router = useRouter();
  const [text, setText] = useState("");
  const go = (q: string) => q.trim() && router.push(`/app?q=${encodeURIComponent(q.trim().slice(0, 500))}`);
  return (
    <div className="flex w-full flex-col gap-3">
      <form
        className="flex items-end gap-2 rounded-[28px] border border-foreground/10 bg-card p-2.5 shadow-md focus-within:ring-2 focus-within:ring-ring"
        onSubmit={(e) => { e.preventDefault(); go(text); }}
      >
        <label htmlFor="start-q" className="sr-only">چه وسیله‌ای لازم دارید؟</label>
        <textarea
          id="start-q"
          rows={2}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(text); } }}
          placeholder="مثلاً: یه ماشین ظرفشویی برای خانواده سه‌نفره، بی‌صدا، تا ۴۰ میلیون"
          className="min-h-14 flex-1 resize-none bg-transparent px-3 py-2 text-body-lg outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" size="lg" disabled={!text.trim()} aria-label="شروع گفت‌وگو" className="disabled:bg-secondary disabled:text-foreground/60 disabled:opacity-100">
          <SendHorizontalIcon className="rotate-180" />
          <span className="max-sm:hidden">بپرس</span>
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((q) => (
          <button key={q} type="button" onClick={() => go(q)} className="rounded-full border border-foreground/15 bg-background/70 px-3.5 py-1.5 text-caption hover:border-foreground hover:bg-card">
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
