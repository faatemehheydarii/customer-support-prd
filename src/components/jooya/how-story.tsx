"use client";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, ImageIcon, LockIcon, MicIcon, SearchIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";

/** «جویا چطور کار می‌کند»: a scroll story; on desktop the picture stays pinned and follows the step (as on Khaneh-Ara). */
const STEPS = [
  { n: "۱", title: "بگویید، همان‌طور که به یک دوست می‌گویید", text: "با نوشتن، با صدا یا با یک عکس. لازم نیست بدانید کار در کدام اپ انجام می‌شود یا چه فیلتری بزنید. اگر چیزی کم باشد، جویا قبل از جستجو می‌پرسد: سایز، بودجه، محدوده." },
  { n: "۲", title: "جویا به سرویس‌ها وصل می‌شود", text: "فروشگاه‌ها، نقشه، آگهی‌ها، اقامتگاه‌ها و بقیه. شما نه اپ نصب می‌کنید، نه چیزی تنظیم می‌کنید؛ اتصال‌ها کار جویاست." },
  { n: "۳", title: "جمع می‌کند، مقایسه می‌کند، کار را جلو می‌برد", text: "گزینه‌ها را کنار هم می‌گذارد، با منبع و قیمت. بعد اگر بخواهید قدم‌ها را جلو می‌برد: سبد، آدرس، ارسال. هر قدم حساس، مثل پرداخت، با تأیید خود شماست." },
];
const SERVICES = ["دیجی‌کالا", "ترب", "بلد", "دیوار", "جاباما", "اسنپ‌فود", "گنجور", "نشان"];

export function HowStory() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }, { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
      <div className="flex flex-col">
        {STEPS.map((s, i) => (
          <div key={s.n} data-i={i} ref={(el) => { refs.current[i] = el; }} className="flex flex-col gap-3 py-8 lg:min-h-[62vh] lg:justify-center">
            <span className={cn("flex size-10 items-center justify-center rounded-full font-display text-[18px] transition-colors", active === i ? "bg-lime" : "bg-[#1a1714]/[0.07]")}>{s.n}</span>
            <h3 className="font-display text-[26px] leading-snug sm:text-[30px]">{s.title}</h3>
            <p className="max-w-md text-[16px] leading-8 text-[#665c52]">{s.text}</p>
            <div className="lg:hidden"><Picture i={i} /></div>
          </div>
        ))}
      </div>
      {/* the picture starts level with the first step and then stays centred beside whichever step is in view */}
      <div className="hidden lg:block lg:pt-[max(0px,calc(31vh-210px))]">
        <div className="sticky top-[calc(50vh-210px)]"><Picture i={active} /></div>
      </div>
    </div>
  );
}

function Picture({ i }: { i: number }) {
  return (
    <div className="relative flex h-[360px] items-center justify-center overflow-hidden rounded-[32px] bg-[#1a1714] p-8 text-[#f7f2ea] sm:h-[420px]">
      <div key={i} className="demo-rise w-full max-w-[420px]">
        {i === 0 && (
          <div className="flex flex-col gap-4">
            <span className="ms-auto max-w-[90%] rounded-[22px] rounded-ee-md bg-[#f7f2ea] px-4 py-3 text-[15px] text-[#1a1714]">یه کفش پیاده‌روی زنانه می‌خوام، تا ۵ میلیون</span>
            <span className="me-auto max-w-[90%] rounded-[22px] rounded-es-md bg-white/10 px-4 py-3 text-[14px]">سایزتان چند است؟ <span className="ms-1 rounded-full bg-lime px-2 py-0.5 text-[12px] font-bold text-[#1a1714]">۳۸</span></span>
            <span className="mt-4 flex items-center gap-2 rounded-full bg-white/10 p-2 ps-5 text-[13px] text-[#b3a797]"><span className="flex-1">نوشتن، گفتن یا عکس…</span><ImageIcon className="size-5" /><MicIcon className="size-5" /><span className="flex size-9 items-center justify-center rounded-full bg-lime text-[#1a1714]">↑</span></span>
          </div>
        )}
        {i === 1 && (
          <div className="relative mx-auto aspect-square w-[320px]">
            <span className="absolute left-1/2 top-1/2 z-10 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[24px] bg-lime text-[#1a1714] shadow-[0_0_60px_rgba(200,245,96,.35)]"><SearchIcon className="size-9" strokeWidth={2.6} /></span>
            {SERVICES.map((s, k) => {
              const a = (k / SERVICES.length) * Math.PI * 2;
              return (
                <span key={s} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-[13px]"
                  style={{ left: `${50 + Math.cos(a) * 40}%`, top: `${50 + Math.sin(a) * 40}%`, animation: `jy-glow 2.4s ${k * 0.3}s ease-in-out infinite` }}>{s}</span>
              );
            })}
          </div>
        )}
        {i === 2 && (
          <ol className="flex flex-col gap-2.5 text-[15px]">
            {["۹ گزینه از ۳ فروشگاه پیدا شد", "۳ تا در بودجه و سایز شما", "مقایسه با هم‌قیمت‌ها", "سبد و آدرس تحویل", "ارسال و درگاه انتخاب شد"].map((t, k) => (
              <li key={t} className="demo-rise flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-2.5" style={{ animationDelay: `${k * 0.18}s` }}><span className="flex size-6 items-center justify-center rounded-full bg-lime text-[#1a1714]"><CheckIcon className="size-3.5" strokeWidth={3} /></span>{t}</li>
            ))}
            <li className="demo-rise flex items-center gap-3 rounded-2xl border border-dashed border-lime/60 px-4 py-2.5 text-lime" style={{ animationDelay: "1s" }}><LockIcon className="size-5" />پرداخت؟ فقط با تأیید شما</li>
          </ol>
        )}
      </div>
    </div>
  );
}
