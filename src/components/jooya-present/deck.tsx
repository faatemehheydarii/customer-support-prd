"use client";
import { useEffect, useRef, useState } from "react";
import { JooyaLogo, JooyaSymbol } from "@/components/jooya/logo";
import { ArrowUpLeftIcon, CheckIcon, ChevronDownIcon, HandIcon, LaptopIcon, LockIcon, PauseIcon, PlayIcon, PlugZapIcon, RotateCcwIcon, SlidersHorizontalIcon, SmartphoneIcon, TabletIcon, TimerIcon, WorkflowIcon, XIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "@/demo/device-frame";
import type { Device } from "@/demo/types";
import { NeedsMap, NeedsToggle } from "./needs-map";
import { CREDITS, SCENARIOS, TALK_MINUTES } from "./config";

/**
 * Jooya presentation (Ava, Dec 17): one vertical story; every scroll lands on one whole slide (snap). A thin vertical
 * progress rail sits on the right with the current section's name beside it; slides keep the same margin on both
 * sides, as wide as that rail. No small eyebrow titles on the slides. Content follows the landing after the review.
 */
const SECTIONS = [
  { id: "intro", label: "معرفی" }, { id: "problem", label: "مسئله" }, { id: "solution", label: "راهکار" },
  { id: "why", label: "چرا جویا" }, { id: "showcase", label: "نمایش محصول" }, { id: "enter", label: "ورود" }, { id: "team", label: "تیم" },
];
const STAGE = "/jooya/stage";
// The rail sits at the right edge, its label 24px to its left; side margin = rail inset (32) + bar (3) + gap (24)
// + widest label («نمایش محصول», ~72) + breathing room; the same on the left (Ava, Dec 17).
const PAD = "px-6 lg:px-[168px]";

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
  const dark = SECTIONS[cur]?.id === "solution" || SECTIONS[cur]?.id === "why";

  return (
    <div className="h-dvh bg-[#f3ede3] text-[#1a1714]">
      <Opening />
      <nav aria-label="بخش‌های ارائه" className={cn("fixed bottom-10 right-8 top-10 z-50 hidden gap-6 lg:flex", dark ? "text-[#f7f2ea]" : "text-[#1a1714]")}>
        <span className="order-1 flex w-[3px] flex-col gap-1.5">
          {SECTIONS.map((s, i) => (
            <button key={s.id} type="button" title={s.label} aria-label={s.label} aria-current={i === cur ? "step" : undefined} onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })}
              className={cn("w-[3px] flex-1 rounded-full transition-colors", i === cur ? "bg-lime" : i < cur ? (dark ? "bg-white/50" : "bg-[#1a1714]/50") : dark ? "bg-white/15" : "bg-[#1a1714]/12")} />
          ))}
        </span>
        <span key={cur} className="demo-rise order-2 whitespace-nowrap pt-0 text-[12px] leading-none opacity-70">{SECTIONS[cur]?.label}</span>
      </nav>

      <div ref={scroller} className="h-dvh snap-y snap-proximity overflow-y-auto overscroll-contain">
        <Intro /><Problem /><Solution /><Why /><Showcase /><Enter /><Team />
      </div>
    </div>
  );
}

/** One slide = one screen, with a safe band top and bottom so nothing sits on the edge. */
function Slide({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  return <section id={id} className={cn("relative flex h-dvh snap-start flex-col justify-center overflow-hidden py-[max(40px,7dvh)]", PAD, className)}>{children}</section>;
}
const H2 = "font-display text-[clamp(30px,5.4dvh,52px)] leading-[1.25]";

/* 1 — intro: the promise, and a line that keeps typing real things Jooya does today */
const ASKS = ["تولد سارا پنج‌شنبه‌ست؛ یه کادو و یه شام دنج نزدیک ونک", "یخچالم کهنه شده، می‌خوام بفروشمش", "یه کفش پیاده‌روی زنانه تا ۵ میلیون", "سرخ‌کن بدون روغن تا ۸ میلیون"];
function Intro() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const full = ASKS[i];
    const t = setTimeout(() => { if (n < full.length) setN(n + 1); else { setN(0); setI((i + 1) % ASKS.length); } }, n < full.length ? 50 : 1900);
    return () => clearTimeout(t);
  }, [i, n]);
  return (
    <Slide id="intro" className="jy-soft">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-[4dvh]">
        <JooyaLogo height={56} />
        <h1 className="font-display text-[clamp(40px,9dvh,92px)] leading-[1.15]">از گفتن نیازتان تا انجام کار،<br /><span className="bg-[linear-gradient(transparent_64%,var(--lime)_64%)]">با یک دستیار.</span></h1>
        <p className="max-w-3xl text-[clamp(17px,2.6dvh,24px)] leading-[1.8] text-[#4a423a]">جویا دستیار شخصی برای کارهای روزمره است. به سرویس‌های ایرانی وصل می‌شود، اطلاعات را جمع و مقایسه می‌کند و قدم‌های بعدی را جلو می‌برد؛ با تأیید خود شما.</p>
        <div className="flex w-full items-center gap-3 border-b-2 border-[#1a1714] pb-3 text-[clamp(17px,2.6dvh,24px)]" aria-hidden>
          <span className="text-[#8a7d6d]">«</span><span className="min-h-[1.5em] truncate">{ASKS[i].slice(0, n)}</span><span className="h-7 w-[3px] shrink-0 animate-pulse bg-lime" /><span className="ms-auto flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-[18px]">↑</span>
        </div>
      </div>
    </Slide>
  );
}

/* 2 — problem: three layers, and why now */
function Problem() {
  return (
    <Slide id="problem" className="bg-[#fbf8f3]">
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-[3dvh]">
          <h2 className={H2}>برای هر کار یک اپ؛<br /><span className="text-[#8a7d6d]">برای رسیدن به نتیجه، چند مرحله.</span></h2>
          <ol className="flex flex-col">
            {[["کدام سرویس؟", "برای هر کار باید بدانید سراغ کدام اپ بروید."], ["جمع کردن دستی", "قیمت، آگهی و مکان را از چند جا کنار هم می‌گذارید."], ["هماهنگی قدم‌ها", "کادو، جای شام، بعدش؛ قدم‌ها را خودتان به هم وصل می‌کنید."]].map(([t, d], i) => (
              <li key={t} className="flex items-baseline gap-5 border-t border-[#1a1714]/12 py-[1.8dvh]"><span className="font-display text-[clamp(22px,3.4dvh,30px)] text-[#c9bfae]">{["۱", "۲", "۳"][i]}</span><span className="flex flex-col gap-0.5"><b className="text-[clamp(16px,2.4dvh,20px)]">{t}</b><span className="text-[clamp(13px,1.9dvh,16px)] leading-7 text-[#665c52]">{d}</span></span></li>
            ))}
          </ol>
          <p className="max-w-xl rounded-[20px] bg-[#1a1714]/[0.05] p-4 text-[clamp(13px,1.9dvh,16px)] leading-8 text-[#4a423a]"><b className="text-[#1a1714]">چرا الان؟</b> ابزارهای هوشمند از جواب دادن به انجام کار رسیده‌اند؛ ولی وصل کردنشان به سرویس‌های ایرانی و کار روزمره، برای کاربر عادی هنوز ساده نیست.</p>
        </div>
        <NeedsMap joined={false} />
      </div>
    </Slide>
  );
}

/* 3 — solution: one conversation, three things it does, what works today */
function Solution() {
  return (
    <Slide id="solution" className="bg-[#1a1714] text-[#f7f2ea]">
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-[3dvh]">
          <h2 className={H2}>یک گفتگو، چند سرویس،<br /><span className="text-lime">یک نتیجه.</span></h2>
          <p className="max-w-xl text-[clamp(15px,2.2dvh,19px)] leading-[1.9] text-[#d8cfc2]">نیازتان را به زبان خودتان می‌گویید. جویا سرویس مناسب را انتخاب می‌کند، نتیجه‌ها را کنار هم می‌گذارد و کار را تا قدم آخر جلو می‌برد.</p>
          <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-[24px] bg-white/10 sm:grid-cols-3">
            {[[PlugZapIcon, "وصل به سرویس‌ها", "بدون اینکه کاربر درگیر ابزار و تنظیمات شود."], [SlidersHorizontalIcon, "می‌پرسد و مقایسه می‌کند", "یک فرم کوچک به‌جای حدس؛ کنار هر گزینه دلیلش."], [WorkflowIcon, "کار را جلو می‌برد", "متن آگهی، برنامه‌ی چندکاره، سبد؛ تصمیم با شما."]].map(([I, t, d]) => { const Icon = I as typeof PlugZapIcon; return <li key={t as string} className="flex flex-col gap-2 bg-[#1a1714] p-[2.2dvh]"><Icon className="size-6 text-lime" /><b className="text-[clamp(15px,2.2dvh,18px)]">{t as string}</b><span className="text-[13px] leading-7 text-[#b3a797]">{d as string}</span></li>; })}
          </ul>
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] text-[#b3a797]">همین امروز در جویا؛ نقطه‌ی شروع: خرید</span>
            <span className="flex flex-wrap gap-2 text-[13px]">{["خرید و مقایسه از چند فروشگاه", "قیمت بازار و آگهی دیوار", "برنامه‌ریزی چند کار با هم", "مکان و مسیر روی نقشه", "تاریخچه و ترجیحات", "ربات بله"].map((t) => <span key={t} className="flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1.5"><CheckIcon className="size-3.5 text-lime" strokeWidth={3} />{t}</span>)}</span>
          </div>
        </div>
        <NeedsToggle dark />
      </div>
    </Slide>
  );
}

/* 4 — why Jooya: a fair comparison, and trust */
function Why() {
  return (
    <Slide id="why" className="bg-[#221d19] text-[#f7f2ea]">
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-[3dvh]">
          <h2 className={H2}>فقط اطلاعات پیدا نمی‌کند؛<br /><span className="text-lime">مسیر رسیدن به نتیجه را ساده می‌کند.</span></h2>
          <div className="overflow-hidden rounded-[24px] ring-1 ring-white/10 text-[clamp(13px,1.9dvh,15px)]">
            <div className="grid grid-cols-2 bg-white/[0.04] text-[12px] font-bold"><span className="flex items-center gap-2 p-3.5 text-[#b3a797]"><XIcon className="size-4" />وقتی خودتان انجامش می‌دهید</span><span className="bg-lime/[0.12] p-3.5 text-lime">با جویا</span></div>
            {[["باید بدانید سراغ کدام سرویس بروید", "به زبان خودتان می‌گویید"], ["نتیجه‌ها را از چند جا جمع می‌کنید", "یک‌جا، با منبع هر نتیجه"], ["خودتان مقایسه می‌کنید", "مقایسه با نیاز و بودجه، با دلیل"], ["قدم‌ها را دستی هماهنگ می‌کنید", "قدم بعد آماده است"]].map(([a, b]) => <div key={a} className="grid grid-cols-2 border-t border-white/10"><span className="p-3.5 text-[#b3a797]">{a}</span><span className="bg-lime/[0.06] p-3.5">{b}</span></div>)}
          </div>
        </div>
        <ul className="flex flex-col gap-3">
          {[[HandIcon, "تصمیم با شماست", "جویا پیدا و آماده می‌کند؛ خرید، رزرو و ثبت آگهی فقط با تأیید شما."], [CheckIcon, "واقعی و نمایشی جدا گفته می‌شود", "قیمت‌ها و آگهی‌ها واقعی‌اند؛ سبد و پرداخت در این نسخه نمایشی‌اند."], [LockIcon, "اطلاعات شما پیش خودتان", "تاریخچه و ترجیحات روی دستگاه کاربر است؛ «آنچه جویا از من می‌داند» با یک دکمه پاک می‌شود."], [SlidersHorizontalIcon, "فارسی و بومی", "«یخچالمو می‌خوام بفروشم» را می‌فهمد؛ قیمت به تومان، از بازار ایران."]].map(([I, t, d]) => { const Icon = I as typeof HandIcon; return <li key={t as string} className="flex gap-4 rounded-[22px] bg-white/[0.05] p-[2.2dvh]"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lime text-[#1a1714]"><Icon className="size-5" /></span><span className="flex flex-col gap-1"><b className="text-[clamp(15px,2.2dvh,18px)]">{t as string}</b><span className="text-[13px] leading-7 text-[#b3a797]">{d as string}</span></span></li>; })}
        </ul>
      </div>
    </Slide>
  );
}

/* 5 — showcase: one control bar (device · scenario · timer, all one height), the device below with room around it */
const DEVICES: { d: Device; label: string; Icon: typeof LaptopIcon }[] = [{ d: "desktop", label: "دسکتاپ", Icon: LaptopIcon }, { d: "tablet", label: "تبلت", Icon: TabletIcon }, { d: "mobile", label: "موبایل", Icon: SmartphoneIcon }];
function Showcase() {
  const [device, setDevice] = useState<Device>("desktop");
  const [sc, setSc] = useState(SCENARIOS[0].id);
  const [open, setOpen] = useState(false);
  // First the real landing inside the device; its «start» buttons switch to the recorded scenario. After that,
  // picking a scenario plays it straight away; «لندینگ جویا» in the list goes back to the landing (Ava, Dec 17).
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.jooya === "enter") setInApp(true); };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, []);
  const s = SCENARIOS.find((x) => x.id === sc) ?? SCENARIOS[0];
  const src = inApp ? `/jooya/stage/app?play=${s.id}` : `/jooya/new?in=stage&play=${s.id}`;
  return (
    <section id="showcase" className={cn("relative flex h-dvh snap-start flex-col gap-5 bg-[#e9e2d6] py-[max(28px,4dvh)]", PAD)}>
      <div className="relative z-20 mx-auto flex h-12 items-stretch gap-1 rounded-full bg-[#fbf8f3] p-1 shadow-[0_10px_30px_-18px_rgba(26,23,20,.5)] ring-1 ring-[#1a1714]/[0.06]">
        <div className="flex" role="radiogroup" aria-label="دستگاه">
          {DEVICES.map(({ d, label, Icon }) => (
            <button key={d} type="button" role="radio" aria-checked={device === d} onClick={() => setDevice(d)} title={label}
              className={cn("flex items-center gap-1.5 rounded-full px-3.5 text-[13px] transition", device === d ? "bg-[#1a1714] text-[#f7f2ea]" : "text-[#665c52] hover:bg-[#1a1714]/5")}><Icon className="size-4" /><span className="hidden xl:inline">{label}</span></button>
          ))}
        </div>
        <span className="my-2 w-px bg-[#1a1714]/10" />
        <div className="relative">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox" className="flex h-full min-w-[240px] items-center justify-between gap-3 rounded-full px-4 text-[13px] font-bold hover:bg-[#1a1714]/5">
            <span className="truncate">{inApp ? s.title : "لندینگ جویا"}</span><ChevronDownIcon className={cn("size-4 shrink-0 transition", open && "rotate-180")} />
          </button>
          {open && (
            <ul role="listbox" aria-label="سناریو" className="demo-rise absolute start-0 top-full mt-2 w-full overflow-hidden rounded-2xl bg-[#fbf8f3] p-1 text-[13px] shadow-lg ring-1 ring-[#1a1714]/10">
              <li><button type="button" role="option" aria-selected={!inApp} onClick={() => { setInApp(false); setOpen(false); }} className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start", !inApp ? "bg-lime font-bold" : "hover:bg-[#1a1714]/5")}>لندینگ جویا{!inApp && <CheckIcon className="size-4" />}</button></li>
              {SCENARIOS.map((x) => <li key={x.id}><button type="button" role="option" aria-selected={inApp && x.id === sc} onClick={() => { setSc(x.id); setInApp(true); setOpen(false); }} className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start", inApp && x.id === sc ? "bg-lime font-bold" : "hover:bg-[#1a1714]/5")}>{x.title}{inApp && x.id === sc && <CheckIcon className="size-4" />}</button></li>)}
            </ul>
          )}
        </div>
        <span className="my-2 w-px bg-[#1a1714]/10" />
        <Timer />
      </div>
      <div className="min-h-0 flex-1">
        <DeviceFrame key={`${device}-${src}`} device={device} src={src} title={inApp ? `جویا — ${s.title}` : "لندینگ جویا"} url="khaneh-ara.ir/jooya" maxScale={1} />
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
    <div className={cn("flex items-center gap-1 ps-3 text-[13px]", left < 60 && "text-[#b42318]")}>
      <TimerIcon className="size-4" /><b dir="ltr" className="w-12 text-center tabular-nums">{mm}:{ss}</b>
      <button type="button" onClick={() => setRun((r) => !r)} aria-label={run ? "مکث تایمر" : "شروع تایمر"} className="flex size-10 items-center justify-center rounded-full hover:bg-[#1a1714]/5">{run ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}</button>
      <button type="button" onClick={() => { setRun(false); setLeft(TALK_MINUTES * 60); }} aria-label="ریست تایمر" className="flex size-10 items-center justify-center rounded-full hover:bg-[#1a1714]/5"><RotateCcwIcon className="size-4" /></button>
    </div>
  );
}

/**
 * Opening (Ava, Dec 17): the logo motion plays full screen over the first slide, with its sound when the browser
 * allows, then dissolves into slide 1. Browsers block sound until a click, so if autoplay with sound is refused the
 * first frame waits behind one «شروع» button. Skip with the button or Esc; ?intro=0 opens the deck without it.
 */
function Opening() {
  const [state, setState] = useState<"wait" | "play" | "fade" | "done">("wait");
  const v = useRef<HTMLVideoElement>(null);
  const end = () => { setState("fade"); setTimeout(() => setState("done"), 900); };
  useEffect(() => {
    if (new URLSearchParams(location.search).get("intro") === "0") { const t = setTimeout(() => setState("done"), 0); return () => clearTimeout(t); }
    const el = v.current;
    if (!el) return;
    el.play().then(() => setState("play")).catch(() => {});
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") end(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  if (state === "done") return null;
  return (
    <div className={cn("fixed inset-0 z-[100] flex items-center justify-center bg-[#2a1e16] transition-opacity duration-[900ms]", state === "fade" && "pointer-events-none opacity-0")}>
      <video ref={v} src="/jooya/intro.mp4" playsInline preload="auto" onEnded={end} className="size-full object-contain" />
      {state === "wait" && (
        <button type="button" onClick={() => { const el = v.current; if (!el) return; el.muted = false; el.play().then(() => setState("play")).catch(() => { el.muted = true; el.play().then(() => setState("play")).catch(end); }); }}
          className="absolute bottom-[12dvh] rounded-full bg-lime px-8 py-3.5 text-[17px] font-bold text-[#1a1714]">شروع ارائه</button>
      )}
      <button type="button" onClick={end} className="absolute bottom-6 left-6 rounded-full px-4 py-2 text-[13px] text-[#f3eee4]/60 hover:text-[#f3eee4]">رد کردن</button>
    </div>
  );
}

/* 6 — into the product */
function Enter() {
  return (
    <Slide id="enter" className="items-center text-center">
      <div className="flex max-w-3xl flex-col items-center gap-8">
        <JooyaSymbol size={64} tile />
        <h2 className="font-display text-[clamp(38px,8dvh,68px)] leading-[1.2]">حالا جویا را<br />از نزدیک ببینیم.</h2>
        <a href={STAGE} target="_blank" rel="noopener" className="group flex items-center gap-3 rounded-full bg-[#1a1714] px-9 py-4 text-[18px] font-bold text-[#f7f2ea] transition hover:bg-[#2a2420]">ورود به جویا<ArrowUpLeftIcon className="size-5 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" /></a>
      </div>
    </Slide>
  );
}

/* 7 — credits */
function Team() {
  return (
    <Slide id="team" className="bg-[#fbf8f3]">
      <div aria-hidden className="pointer-events-none absolute -top-40 end-[-10%] size-[620px] rounded-full bg-[radial-gradient(circle,rgb(200_245_96/0.28),transparent_65%)]" />
      <div className="relative flex w-full flex-col gap-[6dvh]">
        <div className="flex items-end justify-between gap-6 border-b border-[#1a1714]/15 pb-[4dvh]">
          <span className="flex flex-col gap-3"><JooyaLogo height={88} label={CREDITS.product} /><span className="text-[clamp(16px,2.4dvh,22px)] text-[#665c52]">{CREDITS.tagline}</span></span>
          <span className="rounded-full bg-[#1a1714] px-4 py-2 text-[14px] text-[#f7f2ea]">{CREDITS.when}</span>
        </div>
        <dl className="grid grid-cols-1 gap-x-12 gap-y-[4dvh] sm:grid-cols-2 lg:flex lg:justify-between">
          <Credit k="تیم" v={CREDITS.team} />
          <Credit k="منتور" v={[CREDITS.mentor]} />
          <Credit k="دوره" v={[CREDITS.course]} ltr />
          <Credit k="برگزارکننده" v={[CREDITS.organizer]} />
        </dl>
      </div>
    </Slide>
  );
}
function Credit({ k, v, ltr }: { k: string; v: string[]; ltr?: boolean }) {
  return <div className="flex flex-col gap-2"><dt className="flex items-center gap-2 text-[12px] font-bold text-[#8a7d6d]"><span className="size-1.5 rounded-full bg-lime-deep" />{k}</dt>{v.map((x) => <dd key={x} dir={ltr ? "ltr" : undefined} className={cn("text-[clamp(17px,2.6dvh,24px)] font-bold leading-snug", ltr && "text-end text-[clamp(15px,2.2dvh,19px)] tracking-wide lg:whitespace-nowrap")}>{x}</dd>)}</div>;
}
