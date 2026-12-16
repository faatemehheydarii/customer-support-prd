"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpLeftIcon, ChevronDownIcon, LaptopIcon, PauseIcon, PlayIcon, PlugZapIcon, RotateCcwIcon, SmartphoneIcon, TabletIcon, TimerIcon, WorkflowIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "@/demo/device-frame";
import type { Device } from "@/demo/types";
import { NeedsMap, NeedsToggle } from "./needs-map";
import { CREDITS, SCENARIOS, TALK_MINUTES } from "./config";

/**
 * Jooya presentation (Ava, Dec 16): one vertical story, each section a large slide. Intro → problem → solution →
 * the product itself → into the stand-alone demo → team. A thin progress bar follows the scroll.
 */
const SECTIONS = [
  { id: "intro", label: "معرفی" },
  { id: "problem", label: "مسئله" },
  { id: "solution", label: "راهکار" },
  { id: "showcase", label: "نمایش محصول" },
  { id: "enter", label: "محیط نمایشی" },
  { id: "team", label: "تیم" },
];
const STAGE = "/jooya/stage";

export function JooyaDeck() {
  const [cur, setCur] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setCur(SECTIONS.findIndex((s) => s.id === e.target.id)); }, { root, threshold: 0.55 });
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      const go = (d: number) => { e.preventDefault(); document.getElementById(SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, cur + d))].id)?.scrollIntoView({ behavior: "smooth" }); };
      if (e.key === "ArrowDown" || e.key === "PageDown") go(1);
      if (e.key === "ArrowUp" || e.key === "PageUp") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => { io.disconnect(); window.removeEventListener("keydown", key); };
  }, [cur]);

  return (
    <div className="h-dvh bg-[#f3ede3] text-[#1a1714]">
      {/* progress */}
      <nav aria-label="بخش‌های ارائه" className="fixed inset-x-0 top-0 z-50 flex gap-1 px-4 pt-3">
        {SECTIONS.map((s, i) => (
          <button key={s.id} type="button" onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })} aria-current={i === cur ? "step" : undefined}
            className="group relative h-4 flex-1" title={s.label}>
            <span className={cn("absolute inset-x-0 top-1.5 h-[3px] rounded-full transition-colors", i < cur ? "bg-[#1a1714]/60" : i === cur ? "bg-lime" : "bg-[#1a1714]/12")} />
            <span className={cn("absolute top-3 text-[11px] transition-opacity start-0", i === cur ? "opacity-70" : "opacity-0 group-hover:opacity-60")}>{s.label}</span>
          </button>
        ))}
      </nav>

      <div ref={scroller} className="h-dvh snap-y snap-proximity overflow-y-auto scroll-smooth">
        <Intro />
        <Problem />
        <Solution />
        <Showcase />
        <Enter />
        <Team />
      </div>
    </div>
  );
}

function Slide({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return <section id={id} className={cn("relative flex min-h-dvh snap-start flex-col justify-center px-6 py-20 sm:px-14", className)}>{children}</section>;
}

/* 1 — intro: minimal; one line keeps typing everyday needs */
const ASKS = ["یه کفش پیاده‌روی تا ۵ میلیون می‌خوام", "یخچال قدیمی‌ام را چند بفروشم؟", "کافه‌ی آرام نزدیک ونک", "دو شب شمال با خانواده"];
function Intro() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const full = ASKS[i];
    const t = setTimeout(() => { if (n < full.length) setN(n + 1); else { setN(0); setI((i + 1) % ASKS.length); } }, n < full.length ? 55 : 1800);
    return () => clearTimeout(t);
  }, [i, n]);
  return (
    <Slide id="intro" className="items-start">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <span className="flex items-center gap-3"><Logo /><span dir="ltr" className="text-[13px] font-bold tracking-[0.35em] text-[#8a7d6d]">JOOYA</span></span>
        <h1 className="font-display text-[56px] leading-[1.15] sm:text-[88px]">جویا؛<br />دستیار شخصی شما</h1>
        <p className="max-w-2xl text-[20px] leading-10 text-[#4a423a] sm:text-[24px]">نیازتان را بگویید؛ جویا سرویس‌های مناسب را پیدا می‌کند و انجام کارها را برایتان ساده‌تر می‌کند.</p>
        <div className="flex w-full max-w-2xl items-center gap-3 border-b-2 border-[#1a1714] pb-3 text-[20px] sm:text-[24px]" aria-hidden>
          <span className="text-[#8a7d6d]">«</span><span className="min-h-[1.5em]">{ASKS[i].slice(0, n)}</span><span className="h-7 w-[3px] animate-pulse bg-lime" /><span className="ms-auto flex size-11 items-center justify-center rounded-full bg-lime text-[18px]">↑</span>
        </div>
      </div>
      <span className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-[12px] text-[#8a7d6d]">پایین بروید<ChevronDownIcon className="size-4 animate-bounce" /></span>
    </Slide>
  );
}

/* 2 — problem: human first, then the shift in products; the picture shows needs together, services apart */
function Problem() {
  return (
    <Slide id="problem" className="bg-[#fbf8f3]">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-6">
          <span className="text-[14px] font-bold text-[#8a7d6d]">مسئله</span>
          <h2 className="font-display text-[38px] leading-[1.25] sm:text-[50px]">نیازهای ما به هم وصل‌اند؛<br /><span className="text-[#8a7d6d]">سرویس‌هایشان نه.</span></h2>
          <p className="max-w-xl text-[17px] leading-9 text-[#4a423a]">خرید، فروش، غذا، سفر، مسیر، سرگرمی و خدمات. برای هر کدام سراغ یک سرویس می‌رویم، جستجو و مقایسه می‌کنیم و مراحل را خودمان جلو می‌بریم. هم‌زمان محصولات به سمت تجربه‌های شخصی‌تر می‌روند و هوش مصنوعی از جواب دادن به سمت Agentهایی که کار انجام می‌دهند؛ ولی برای کاربر عادی، پیدا کردن و تنظیم این ابزارها هنوز ساده نیست.</p>
          <ol className="mt-2 flex flex-col">
            {["پراکندگی سرویس‌ها و ابزارها", "گسست اطلاعات و زمینه‌ی نیاز کاربر", "پیچیدگی جستجو، مقایسه و هماهنگی مراحل"].map((t, i) => (
              <li key={t} className="flex items-baseline gap-5 border-t border-[#1a1714]/12 py-4"><span className="font-display text-[30px] text-[#c9bfae]">{["۱", "۲", "۳"][i]}</span><b className="text-[19px]">{t}</b></li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col items-center gap-2">
          <NeedsMap joined={false} />
          <span className="text-[12px] text-[#8a7d6d]">روی هر نیاز بروید تا مسیرش را ببینید.</span>
        </div>
      </div>
    </Slide>
  );
}

/* 3 — solution: two current values, one horizon */
function Solution() {
  return (
    <Slide id="solution" className="bg-[#1a1714] text-[#f7f2ea]">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="order-2 lg:order-1"><NeedsToggle dark /></div>
        <div className="order-1 flex flex-col gap-8 lg:order-2">
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-bold text-[#b3a797]">راهکار</span>
            <h2 className="font-display text-[38px] leading-[1.25] sm:text-[50px]">جویا؛ دستیار شخصی شما</h2>
            <p className="max-w-xl text-[18px] leading-9 text-[#d8cfc2]">نیازتان را بگویید؛ جویا به سرویس‌های موردنیاز متصل می‌شود و انجام کارها را برایتان ساده‌تر می‌کند.</p>
          </div>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[28px] bg-white/10 sm:grid-cols-2">
            <div className="flex flex-col gap-3 bg-[#1a1714] p-6"><PlugZapIcon className="size-7 text-lime" /><b className="text-[22px]">اتصال به سرویس‌ها</b><span className="text-[15px] leading-8 text-[#b3a797]">دسترسی یکپارچه به سرویس‌ها و ابزارها، بدون اینکه کاربر درگیر تنظیمات فنی و اتصال‌ها شود.</span></div>
            <div className="flex flex-col gap-3 bg-[#1a1714] p-6"><WorkflowIcon className="size-7 text-lime" /><b className="text-[22px]">انجام کارها</b><span className="text-[15px] leading-8 text-[#b3a797]">فهم درخواست، جمع کردن اطلاعات از سرویس‌ها، ترکیب نتیجه‌ها و پیش بردن مراحل یک کار.</span></div>
          </div>
          <div className="flex items-start gap-4 rounded-[28px] border border-dashed border-white/25 p-6 text-[#b3a797]">
            <span className="mt-1 shrink-0 rounded-full border border-white/25 px-3 py-1 text-[12px]">افق توسعه</span>
            <span className="flex flex-col gap-1"><b className="text-[18px] text-[#d8cfc2]">شناخت تدریجی کاربر</b><span className="text-[15px] leading-8">حفظ تاریخچه و زمینه‌ی گفتگوها، شناخت ترجیحات و شخصی‌سازی در طول زمان. در نسخه‌ی فعلی نیست؛ مسیر بعدی ماست.</span></span>
          </div>
        </div>
      </div>
    </Slide>
  );
}

/* 4 — showcase: quiet stage, three device picks and the timer on top, scenarios in a small list bottom-right */
const DEVICES: { d: Device; label: string; Icon: typeof LaptopIcon }[] = [{ d: "desktop", label: "دسکتاپ", Icon: LaptopIcon }, { d: "tablet", label: "تبلت", Icon: TabletIcon }, { d: "mobile", label: "موبایل", Icon: SmartphoneIcon }];
function Showcase() {
  const [device, setDevice] = useState<Device>("desktop");
  const [sc, setSc] = useState(SCENARIOS[0].id);
  const [open, setOpen] = useState(false);
  const s = SCENARIOS.find((x) => x.id === sc) ?? SCENARIOS[0];
  return (
    <section id="showcase" className="relative flex h-dvh snap-start flex-col bg-[#e9e2d6] px-4 pb-4 pt-10 sm:px-8">
      <div className="flex items-center justify-center gap-3 py-2">
        <div className="flex rounded-full bg-[#fbf8f3] p-1 shadow-sm" role="radiogroup" aria-label="دستگاه">
          {DEVICES.map(({ d, label, Icon }) => (
            <button key={d} type="button" role="radio" aria-checked={device === d} onClick={() => setDevice(d)} title={label}
              className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]", device === d ? "bg-[#1a1714] text-[#f7f2ea]" : "text-[#665c52]")}><Icon className="size-4" /><span className="hidden sm:inline">{label}</span></button>
          ))}
        </div>
        <Timer />
      </div>
      <div className="min-h-0 flex-1">
        <DeviceFrame key={`${device}-${s.src}`} device={device} src={s.src} title={`جویا — ${s.title}`} url="khaneh-ara.ir/jooya" maxScale={1} />
      </div>
      {/* scenario list: small, bottom-right */}
      <div className="absolute bottom-5 right-5 z-20" dir="rtl">
        {open && (
          <ul className="absolute bottom-full right-0 mb-2 w-[260px] overflow-hidden rounded-2xl bg-[#fbf8f3] py-1 text-[13px] shadow-lg ring-1 ring-[#1a1714]/10" role="listbox" aria-label="سناریوها">
            {SCENARIOS.map((x) => (
              <li key={x.id}><button type="button" role="option" aria-selected={x.id === sc} onClick={() => { setSc(x.id); setOpen(false); }}
                className={cn("flex w-full items-center justify-between gap-2 px-3.5 py-2 text-start hover:bg-[#1a1714]/5", x.id === sc && "font-bold")}>
                <span className="truncate">{x.title}</span>{x.placeholder && <span className="shrink-0 rounded-full bg-[#1a1714]/[0.07] px-2 py-0.5 text-[10px] text-[#8a7d6d]">بدون محتوا</span>}</button></li>
            ))}
          </ul>
        )}
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-2 rounded-full bg-[#1a1714] px-3.5 py-2 text-[12px] text-[#f7f2ea] shadow-md">
          <span className="max-w-[180px] truncate">{s.title}</span><ChevronDownIcon className={cn("size-3.5 transition", open && "rotate-180")} />
        </button>
      </div>
    </section>
  );
}

function Timer() {
  const [left, setLeft] = useState(TALK_MINUTES * 60);
  const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000); return () => clearInterval(t); }, [run]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <div className={cn("flex items-center gap-1 rounded-full bg-[#fbf8f3] py-1 pe-1 ps-3 text-[13px] shadow-sm", left < 60 && "text-[#b42318]")}>
      <TimerIcon className="size-4" /><b dir="ltr" className="w-12 text-center tabular-nums">{mm}:{ss}</b>
      <button type="button" onClick={() => setRun((r) => !r)} aria-label={run ? "مکث تایمر" : "شروع تایمر"} className="flex size-7 items-center justify-center rounded-full hover:bg-[#1a1714]/5">{run ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}</button>
      <button type="button" onClick={() => { setRun(false); setLeft(TALK_MINUTES * 60); }} aria-label="ریست تایمر" className="flex size-7 items-center justify-center rounded-full hover:bg-[#1a1714]/5"><RotateCcwIcon className="size-3.5" /></button>
    </div>
  );
}

/* 5 — into the stand-alone demo */
function Enter() {
  return (
    <Slide id="enter" className="items-center text-center">
      <div className="flex max-w-3xl flex-col items-center gap-7">
        <Logo big />
        <h2 className="font-display text-[44px] leading-[1.2] sm:text-[64px]">حالا جویا را<br />از نزدیک ببینیم.</h2>
        <p className="text-[19px] leading-9 text-[#4a423a]">وارد محیط تعاملی جویا شوید و تجربه‌ی آن را در اندازه‌های مختلف ببینید.</p>
        <a href={STAGE} target="_blank" rel="noopener" className="group flex items-center gap-3 rounded-full bg-[#1a1714] px-8 py-4 text-[18px] font-bold text-[#f7f2ea] transition hover:bg-[#2a2420]">ورود به محیط نمایشی جویا<ArrowUpLeftIcon className="size-5 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" /></a>
      </div>
    </Slide>
  );
}

/* 6 — closing: the link once more, then a small credits block */
function Team() {
  return (
    <Slide id="team" className="bg-[#fbf8f3]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-14">
        <a href={STAGE} target="_blank" rel="noopener" className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-lime px-8 py-7">
          <span className="flex flex-col gap-1"><span className="text-[13px] font-bold opacity-70">ورود به نسخه‌ی شبه‌لایو</span><b className="font-display text-[28px] sm:text-[36px]">جویا را خودتان امتحان کنید</b></span>
          <span className="flex items-center gap-2 rounded-full bg-[#1a1714] px-5 py-3 text-[15px] font-bold text-[#f7f2ea]">باز کردن در تب جدید<ArrowUpLeftIcon className="size-4" /></span>
        </a>
        <dl className="grid grid-cols-1 gap-x-10 gap-y-6 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          <Credit k="محصول" v={[CREDITS.product]} />
          <Credit k="تیم" v={CREDITS.team} />
          <Credit k="بوت‌کمپ" v={[CREDITS.bootcamp, CREDITS.institute]} />
          <Credit k="منتورها" v={CREDITS.mentors} />
        </dl>
        <span className="flex items-center gap-2 text-[12px] text-[#8a7d6d]"><Logo /> نسخه‌ی اولیه · سفارش و پرداخت در نسخه‌ی نمایشی واقعی نیستند.</span>
      </div>
    </Slide>
  );
}
function Credit({ k, v }: { k: string; v: string[] }) {
  return <div className="flex flex-col gap-1.5 border-t border-[#1a1714]/15 pt-4"><dt className="text-[12px] font-bold text-[#8a7d6d]">{k}</dt>{v.map((x, i) => <dd key={i}>{x}</dd>)}</div>;
}
function Logo({ big }: { big?: boolean }) {
  return <span className={cn("flex items-center justify-center bg-[#1a1714] text-lime", big ? "size-16 rounded-[20px]" : "size-9 rounded-[12px]")}><svg viewBox="0 0 24 24" className={big ? "size-8" : "size-[18px]"} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg></span>;
}
