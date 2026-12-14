"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircleMoreIcon, ShoppingBagIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandingStory } from "@/server/shop/public";

// «برای فروشگاه‌ها»: a store page in a browser frame; the widget opens by itself when the block scrolls into view (Ava, Dec 14).
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون تومان`;

export function WidgetShowcase({ w }: { w: NonNullable<LandingStory["widget"]> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0); // 0 closed, 1 teaser, 2 chip pressed, 3 open + asked, 4 answered
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timers = [setTimeout(() => setStep(1), 600), setTimeout(() => setStep(2), 2600), setTimeout(() => setStep(3), 3200), setTimeout(() => setStep(4), 4500)];
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  return (
    <div ref={ref} className="relative overflow-hidden rounded-[28px] bg-card shadow-lg ring-1 ring-foreground/10" aria-label={`نمونه ویجت روی سایت ${w.store}`}>
      {/* browser bar */}
      <div className="flex items-center gap-2 border-b border-foreground/10 bg-secondary px-4 py-2.5" dir="ltr">
        <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-foreground/20" /><i className="size-2.5 rounded-full bg-foreground/20" /><i className="size-2.5 rounded-full bg-foreground/20" /></span>
        <span className="mx-auto rounded-full bg-card px-4 py-1 text-caption text-muted-foreground">khane-lux.example/fridge</span>
      </div>
      {/* the store's own page */}
      <div className="grid min-h-[440px] gap-5 p-5 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <span className="flex items-center gap-2 text-label font-bold"><ShoppingBagIcon className="size-4" aria-hidden />{w.store}</span>
          <span className="flex aspect-square items-center justify-center rounded-2xl bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
            {w.imageUrl ? <img src={w.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
          </span>
        </div>
        <div className="flex flex-col gap-3 pt-8 max-sm:hidden">
          <span className="text-title font-bold">{w.product}</span>
          <span className="text-body text-muted-foreground">{million(w.price)}</span>
          <span className="h-3 w-3/4 rounded-full bg-muted" /><span className="h-3 w-2/3 rounded-full bg-muted" /><span className="h-3 w-1/2 rounded-full bg-muted" />
          <span className="mt-2 h-11 w-40 rounded-full bg-foreground/85" />
        </div>
      </div>
      {/* the widget */}
      <div className={cn("absolute bottom-4 start-4 w-[min(320px,calc(100%-2rem))] origin-bottom overflow-hidden rounded-3xl bg-background shadow-xl ring-1 ring-foreground/10 transition-all duration-500", step >= 3 ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0")}>
        <div className="flex items-center justify-between bg-foreground px-4 py-3 text-background">
          <span className="flex items-center gap-2 text-label"><span className="flex size-7 items-center justify-center rounded-full bg-lime text-foreground"><ShoppingBagIcon className="size-4" aria-hidden /></span>دستیار {w.store}</span>
          <XIcon className="size-4 opacity-70" aria-hidden />
        </div>
        <div className="flex min-h-48 flex-col gap-2.5 p-3.5">
          <span className="w-fit max-w-[85%] rounded-2xl rounded-es-md bg-card px-3 py-2 text-caption">سلام! درباره محصولات و خدمات {w.store} بپرسید.</span>
          {step >= 3 && <span className="rise-in ms-auto w-fit max-w-[85%] rounded-2xl rounded-ee-md bg-foreground px-3 py-2 text-caption text-background">{w.question}</span>}
          {step === 3 && <span className="inline-flex gap-1 px-2 text-foreground"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></span>}
          {step >= 4 && <span className="rise-in w-fit max-w-[90%] rounded-2xl rounded-es-md bg-card px-3 py-2 text-caption">{w.answer}<br /><span className="text-muted-foreground">پشتیبانی {w.store}: {w.hours}</span></span>}
        </div>
      </div>
      {/* the teaser bubble beside the launcher (same as the real widget) */}
      {(step === 1 || step === 2) && (
        <div className="rise-in absolute bottom-16 start-4 flex w-[min(270px,calc(100%-2rem))] flex-col gap-2">
          <span className="relative rounded-[20px] rounded-es-md bg-white py-3 ps-4 pe-10 text-label font-bold shadow-lg">
            سؤالی درباره‌ی این محصول دارید؟
            <XIcon className="absolute end-3 top-3 size-5 rounded-full bg-secondary p-1" aria-hidden />
          </span>
          <span className="flex flex-wrap gap-1.5">
            {["جا می‌شه؟", "گارانتی", "ارسال"].map((c) => (
              <span key={c} className={cn("rounded-full border border-foreground/10 bg-white px-3 py-1 text-caption shadow-sm transition-colors", step === 2 && c === "ارسال" && "border-foreground bg-foreground text-background")}>{c}</span>
            ))}
          </span>
        </div>
      )}
      {/* the launcher, until the panel opens */}
      <span className={cn("absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-foreground py-1.5 ps-1.5 pe-4 text-label text-background shadow-lg transition-opacity", step >= 3 && "opacity-0")}>
        <span className={cn("flex size-8 items-center justify-center rounded-full bg-lime text-foreground", step === 1 && "launcher-pulse")}><MessageCircleMoreIcon className="size-4" aria-hidden /></span>از دستیار بپرسید
      </span>
    </div>
  );
}
