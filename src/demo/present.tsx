"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon, KeyboardIcon, LaptopIcon, ListChecksIcon, PauseIcon, PlayIcon, RadioIcon, RotateCcwIcon, ShrinkIcon, SmartphoneIcon, TabletIcon, TimerIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "./device-frame";
import { JOOYA_SCENARIOS } from "./jooya/data";
import { KHANEH_SCENARIOS } from "./khaneh/data";
import { usePlayer } from "./player";
import type { Device, Product, Scenario, ToApp, ToPresenter } from "./types";

// The presentation room (Ava, Dec 14): the product sits in the middle, in a real device frame; around it only the
// controls a presenter needs — product, device, scripted scenarios with play/pause/step/restart, a 10-minute timer and
// one short line of context. Scenarios run offline from prepared data; «زنده» opens the real app for live questions.
const LANDING = (p: Product): Scenario => ({
  id: "landing", product: p, device: p === "khaneh" ? "mobile" : "desktop", title: "لندینگ",
  caption: p === "khaneh" ? "اول صفحه‌ی معرفی؛ بعد ورود به دستیار." : "صفحه‌ی معرفی جویا؛ بعد ورود به جستجو.",
  steps: [{ id: "scroll", label: "اسکرول لندینگ", dur: 32000 }],
});
const LISTS: Record<Product, Scenario[]> = { khaneh: [LANDING("khaneh"), ...KHANEH_SCENARIOS], jooya: [LANDING("jooya"), ...JOOYA_SCENARIOS] };
const NAMES: Record<Product, string> = { khaneh: "خانه‌آرا", jooya: "جویا" };
const LINE: Record<Product, string> = {
  khaneh: "خانه‌آرا از یک دستیار خرید تخصصی لوازم خانگی شروع شد.",
  jooya: "جویا، جستجوی مکالمه‌ای برای نیازهای روزمره‌ی ایرانی‌ها.",
};
const APP: Record<Product, string> = { khaneh: "/demo/khaneh-ara", jooya: "/jooya/app" };
const LIVE: Record<Product, string> = { khaneh: "/app", jooya: "/jooya/app?idle=1" };
const HOME: Record<Product, string> = { khaneh: "/", jooya: "/jooya" };
const URLS: Record<Product, string> = { khaneh: "khaneh-ara.ir", jooya: "khaneh-ara.ir/jooya" };

/** Landing scroll progress (0–1); outside React state so the animation loop can keep it. One presenter per page. */
const scroll = { t: 0 };

export function Presenter() {
  const [product, setProduct] = useState<Product>("khaneh");
  const [device, setDevice] = useState<Device>("mobile");
  const [live, setLive] = useState(false);
  const [wrap, setWrap] = useState(false);
  const p = usePlayer(LISTS[product], { playing: false });
  const frame = useRef<HTMLIFrameElement>(null);
  const isLanding = p.scenario.id === "landing";

  // Where the frame points. The step is in the URL too, so a device switch reloads on the same moment.
  const [srcStep, setSrcStep] = useState(0);
  const src = live ? LIVE[product] : isLanding ? `${HOME[product]}?present=1` : `${APP[product]}?embed=1&s=${p.scenario.id}&step=${srcStep}`;

  const send = useCallback(() => {
    const w = frame.current?.contentWindow;
    if (!w || live || isLanding) return;
    w.postMessage({ ns: "demo", type: "set", scenario: p.scenario.id, step: p.step } satisfies ToApp, window.location.origin);
  }, [live, isLanding, p.scenario.id, p.step]);
  useEffect(() => { send(); }, [send]);

  useEffect(() => {
    const on = (e: MessageEvent<ToPresenter>) => {
      if (e.origin !== window.location.origin || e.data?.ns !== "demo") return;
      if (e.data.type === "ready") send();
      if (e.data.type === "advance") p.next();
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [send, p]);

  const selectScenario = (id: string) => {
    const sc = LISTS[product].find((s) => s.id === id)!;
    scroll.t = 0; setSrcStep(0); setLive(false);
    if (id !== "landing") setDevice((d) => (p.scenario.id === "landing" ? sc.device : d));
    p.select(id);
  };
  const switchProduct = (next: Product) => {
    if (next === product) return;
    scroll.t = 0; setSrcStep(0); setLive(false); setProduct(next);
    setDevice(next === "khaneh" ? "mobile" : "desktop");
  };
  // Landing: scroll the page inside the frame slowly from top to bottom while «playing».
  useEffect(() => {
    if (!isLanding || live || !p.playing) return;
    const dur = p.scenario.steps[0].dur;
    let raf = 0; let last = performance.now();
    const tick = (t: number) => {
      scroll.t = Math.min(1, scroll.t + (t - last) / dur); last = t;
      const d = frame.current?.contentDocument?.scrollingElement;
      if (d) d.scrollTop = scroll.t * (d.scrollHeight - d.clientHeight);
      if (scroll.t < 1) raf = requestAnimationFrame(tick);
      else { const next = LISTS[product][1]; selectScenario(next.id); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- selectScenario is stable enough
  }, [isLanding, live, p.playing, product]);

  // After switching product, the player's list changes; start on the landing, paused.
  useEffect(() => { p.select("landing"); p.pause(); }, [product]); // eslint-disable-line react-hooks/exhaustive-deps
  function restartAll() { scroll.t = 0; setSrcStep(0); p.restart(); }
  const switchDevice = (d: Device) => { setSrcStep(p.step); setDevice(d); };

  // Keyboard: space play/pause, arrows step, R restart, F full screen, 1-3 devices.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === " ") { e.preventDefault(); p.toggle(); }
      else if (e.key === "ArrowLeft") p.next();
      else if (e.key === "ArrowRight") p.prev();
      else if (e.key.toLowerCase() === "r") restartAll();
      else if (e.key.toLowerCase() === "f") toggleFull();
      else if (e.key === "1") switchDevice("mobile"); else if (e.key === "2") switchDevice("tablet"); else if (e.key === "3") switchDevice("desktop");
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#1a1714] text-[#f1eadf]">
      {/* top bar */}
      <header className="flex shrink-0 flex-wrap items-center gap-2 px-4 py-2.5 lg:gap-3 lg:px-6">
        <Seg value={product} onChange={(v) => switchProduct(v as Product)} items={[["khaneh", "خانه‌آرا"], ["jooya", "جویا"]]} big />
        <Seg value={device} onChange={(v) => switchDevice(v as Device)} items={[["mobile", "موبایل", SmartphoneIcon], ["tablet", "تبلت", TabletIcon], ["desktop", "دسکتاپ", LaptopIcon]]} />
        <span className="flex items-center gap-1 rounded-full bg-white/[0.06] p-1 text-[12px]">
          <button type="button" onClick={() => setLive(false)} className={cn("rounded-full px-3 py-1.5", !live && "bg-white/15")}>دمو</button>
          <button type="button" onClick={() => setLive(true)} className={cn("flex items-center gap-1 rounded-full px-3 py-1.5", live && "bg-[#b42318] text-white")}><RadioIcon className="size-3.5" />زنده</button>
        </span>
        <span className="ms-auto flex items-center gap-2">
          <span className="hidden rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-[#b3a797] md:inline">{live ? "اتصال واقعی · ممکن است کند باشد" : "حالت دمو · داده‌ی نمونه"}</span>
          <Timer />
          <Keys />
          <button type="button" onClick={() => setWrap(true)} className="flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-2 text-[12px] hover:bg-white/10"><ListChecksIcon className="size-4" />جمع‌بندی</button>
          <FullButton />
        </span>
      </header>

      {/* stage */}
      <main className="relative flex min-h-0 flex-1 items-stretch gap-4 px-4 pb-2 lg:px-6">
        <aside className="hidden w-60 shrink-0 flex-col gap-1.5 overflow-y-auto py-2 [scrollbar-width:none] xl:flex">
          <span className="px-2 text-[12px] text-[#b3a797]">سناریوهای {NAMES[product]}</span>
          {LISTS[product].map((s, i) => (
            <button key={s.id} type="button" onClick={() => selectScenario(s.id)} className={cn("flex items-center gap-2 rounded-2xl px-3 py-2.5 text-start text-[13px] transition", s.id === p.scenario.id && !live ? "bg-lime text-[#1a1714]" : "hover:bg-white/[0.06]")}>
              <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-[11px]", s.id === p.scenario.id && !live ? "bg-[#1a1714] text-lime" : "bg-white/10")}>{(i + 1).toLocaleString("fa-IR")}</span>{s.title}
            </button>
          ))}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 py-2">
            <DeviceFrame key={`${product}-${device}-${live}-${isLanding}-${p.scenario.id}`} ref={frame} device={device} src={src} title={`${NAMES[product]} — ${p.scenario.title}`} url={URLS[product]} dark={product === "khaneh" && !isLanding} />
          </div>
          <p className="shrink-0 pb-1 text-center text-[13px] text-[#b3a797]"><b className="text-[#f1eadf]">{LINE[product]}</b> {live ? "حالت زنده: هر سؤالی را خودتان بپرسید." : p.scenario.caption}</p>
        </div>
      </main>

      {/* scenario controls */}
      {!live && (
        <footer className="flex shrink-0 flex-col gap-2 border-t border-white/10 px-4 py-2.5 lg:px-6">
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] xl:hidden">
            {LISTS[product].map((s) => <button key={s.id} type="button" onClick={() => selectScenario(s.id)} className={cn("whitespace-nowrap rounded-full px-3 py-1.5 text-[12px]", s.id === p.scenario.id ? "bg-lime text-[#1a1714]" : "bg-white/[0.06]")}>{s.title}</button>)}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Ctl label="مرحله‌ی قبل (→)" onClick={p.prev}><ChevronRightIcon className="size-5" /></Ctl>
              <button type="button" onClick={() => (p.playing ? p.pause() : p.play())} aria-label={p.playing ? "توقف" : "پخش"} title="پخش / توقف (فاصله)" className="flex size-11 items-center justify-center rounded-full bg-lime text-[#1a1714]">{p.playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}</button>
              <Ctl label="مرحله‌ی بعد (←)" onClick={p.next}><ChevronLeftIcon className="size-5" /></Ctl>
              <Ctl label="از ابتدا (R)" onClick={restartAll}><RotateCcwIcon className="size-4" /></Ctl>
            </span>
            <ol className="flex min-w-0 flex-1 gap-1" aria-label="مراحل">
              {p.scenario.steps.map((s, i) => (
                <li key={s.id} className="min-w-0 flex-1">
                  <button type="button" onClick={() => p.goto(i)} className="flex w-full flex-col gap-1 text-start" aria-current={i === p.step ? "step" : undefined}>
                    <span className="h-1.5 overflow-hidden rounded-full bg-white/10"><span className={cn("block h-full rounded-full bg-lime", i < p.step ? "w-full" : i === p.step ? (p.playing ? "progress-fill" : "w-1/2") : "w-0")} style={i === p.step && p.playing ? { animationDuration: `${s.dur}ms` } : undefined} key={`${p.scenario.id}-${i}-${p.step}-${p.playing}`} /></span>
                    <span className={cn("truncate text-[11px]", i === p.step ? "text-[#f1eadf]" : "text-[#8a7d6d]")}>{s.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </footer>
      )}
      {wrap && <Wrap onClose={() => setWrap(false)} />}
    </div>
  );
}

function Seg({ value, onChange, items, big }: { value: string; onChange: (v: string) => void; items: [string, string, React.ComponentType<{ className?: string }>?][]; big?: boolean }) {
  return (
    <span className="flex items-center gap-1 rounded-full bg-white/[0.06] p-1" role="radiogroup">
      {items.map(([v, label, Icon]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] transition", big && "px-4 font-bold", value === v ? "bg-[#f1eadf] text-[#1a1714]" : "hover:bg-white/10")}>
          {Icon && <Icon className="size-4" />}<span className={cn(Icon && "max-sm:hidden")}>{label}</span>
        </button>
      ))}
    </span>
  );
}

/** The keyboard shortcuts, visible: a button in the top bar opens the list (Ava: «nobody sees these keys»). */
const KEYS: [string, string][] = [["فاصله", "پخش / توقف"], ["←", "مرحله‌ی بعد"], ["→", "مرحله‌ی قبل"], ["R", "اجرا از اول"], ["F", "تمام‌صفحه"], ["۱ ۲ ۳", "موبایل · تبلت · دسکتاپ"]];
function Keys() {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="کلیدهای میانبر" title="کلیدهای میانبر" className="flex size-9 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/10"><KeyboardIcon className="size-4" /></button>
      {open && (
        <span className="demo-rise absolute end-0 top-full z-40 mt-2 flex w-64 flex-col gap-1.5 rounded-2xl bg-[#2a2420] p-3 text-[13px] shadow-xl ring-1 ring-white/10">
          <b className="mb-1 text-[12px] text-[#b3a797]">کلیدهای میانبر</b>
          {KEYS.map(([k, t]) => <span key={k} className="flex items-center justify-between gap-3"><span>{t}</span><kbd dir="ltr" className="rounded-md bg-white/10 px-2 py-0.5 font-sans text-[12px]">{k}</kbd></span>)}
        </span>
      )}
    </span>
  );
}

function Ctl({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="flex size-10 items-center justify-center rounded-full hover:bg-white/10">{children}</button>;
}

function Timer() {
  const [left, setLeft] = useState(600);
  const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, [run]);
  const m = Math.floor(left / 60), s = left % 60;
  return (
    <span className={cn("flex items-center gap-1 rounded-full py-1 pe-1 ps-3 text-[14px] tabular-nums", left <= 30 ? "bg-[#b42318] text-white" : left <= 120 ? "bg-[#8a4b06] text-white" : "bg-white/[0.06]")}>
      <TimerIcon className="size-4" />
      <span dir="ltr" className="w-12 text-center font-bold">{`${m}:${String(s).padStart(2, "0")}`}</span>
      <button type="button" onClick={() => setRun((r) => !r)} aria-label={run ? "توقف تایمر" : "شروع تایمر"} className="flex size-7 items-center justify-center rounded-full hover:bg-white/10">{run ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}</button>
      <button type="button" onClick={() => { setRun(false); setLeft(600); }} aria-label="ریست تایمر" className="flex size-7 items-center justify-center rounded-full hover:bg-white/10"><RotateCcwIcon className="size-3.5" /></button>
    </span>
  );
}

function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
}
function FullButton() {
  const [full, setFull] = useState(false);
  useEffect(() => { const on = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", on); return () => document.removeEventListener("fullscreenchange", on); }, []);
  return <button type="button" onClick={toggleFull} aria-label={full ? "خروج از تمام‌صفحه" : "تمام‌صفحه"} className="flex size-9 items-center justify-center rounded-full bg-white/[0.06] hover:bg-white/10">{full ? <ShrinkIcon className="size-4" /> : <ExpandIcon className="size-4" />}</button>;
}

function Wrap({ onClose }: { onClose: () => void }) {
  const facts = [["۲", "محصول روی یک زیرساخت"], ["۹۷", "سرویس ایرانی قابل اتصال با MCP"], ["۶", "حوزه‌ی نیاز روزمره در جویا"]];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="demo-pop relative w-full max-w-[640px] rounded-[32px] bg-[#f3ede3] p-8 text-[#1a1714]">
        <button type="button" onClick={onClose} aria-label="بستن" className="absolute end-5 top-5"><XIcon className="size-5" /></button>
        <b className="font-display text-[34px] leading-tight">از یک دستیار تخصصی، به جستجوی همه‌ی نیازها</b>
        <div className="my-6 grid grid-cols-3 gap-3">{facts.map(([n, t]) => <span key={t} className="flex flex-col rounded-3xl bg-[#fbf8f3] p-4"><b className="font-display text-[40px] leading-none">{n}</b><span className="mt-2 text-[13px] text-[#665c52]">{t}</span></span>)}</div>
        <ul className="flex flex-col gap-2 text-[15px]">
          <li>• خانه‌آرا: خرید و پشتیبانی لوازم خانگی، از سؤال تا پرداخت.</li>
          <li>• جویا: همان موتور، برای غذا، سفر، خرید، مسیر و دست‌دوم.</li>
          <li>• قدم بعد: اتصال زنده‌ی سرویس‌ها، پرداخت واقعی با درگاه، و حساب کاربری.</li>
        </ul>
      </div>
    </div>
  );
}
