"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpIcon, ChevronDownIcon, ClockIcon, ExternalLinkIcon, HistoryIcon, ImageIcon, LogInIcon, MapPinIcon, MenuIcon, MicIcon, PlusIcon, SearchIcon, SparklesIcon, TrainFrontIcon, UserRoundIcon, Volume2Icon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppDriver } from "../player";
import type { Scenario } from "../types";
import { Art } from "../ui/art";
import { SourceChip, SourceScan } from "../ui/bits";
import { BotBubble, Dots, FollowScroll, Tap, UserBubble } from "../ui/chat";
import { PLACES, TehranMap } from "../ui/map";
import { TypeText } from "../ui/type-text";
import { JOOYA_SCENARIOS, matchScenario, type Card, type JScenario } from "./data";
import { LiveThread } from "./live";

const AREAS = ["تهران · شهرک غرب", "تهران · ونک", "تهران · تجریش", "تهران · تهرانپارس"];

export function JooyaApp() {
  const d = useAppDriver(JOOYA_SCENARIOS);
  const [live, setLive] = useState<string | null>(null);
  const [user, setUser] = useState(false);
  const [login, setLogin] = useState(false);
  const [area, setArea] = useState(AREAS[0]);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!d.ready || d.embedded) return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) { const hit = matchScenario(q); const t = setTimeout(() => (hit ? d.local.select(hit) : setLive(q)), 0); return () => clearTimeout(t); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once when ready
  }, [d.ready, d.embedded]);
  if (!d.ready) return <div className="h-dvh bg-[#f3ede3]" />;
  const sc = d.scenario as JScenario;
  const pick = (id: string) => { setLive(null); d.local.select(id); };
  return (
    <div className="flex h-dvh overflow-hidden bg-[#f3ede3] text-[#1a1714]">
      <Sidebar open={menu} onClose={() => setMenu(false)} user={user} onLogin={() => setLogin(true)} current={live ? null : sc.id} onPick={(id) => { pick(id); setMenu(false); }} />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-2 px-4 py-3 md:px-6">
          <button type="button" onClick={() => setMenu(true)} aria-label="منو" className="flex size-10 items-center justify-center rounded-full hover:bg-[#1a1714]/5 lg:hidden"><MenuIcon className="size-5" /></button>
          <Logo className="lg:hidden" />
          <AreaPicker area={area} setArea={setArea} />
          <span className="ms-auto" />
          {user ? (
            <span className="flex items-center gap-2 rounded-full bg-[#fbf8f3] py-1 pe-1 ps-3 text-[13px] shadow-sm">کاربر نمونه<span className="flex size-8 items-center justify-center rounded-full bg-lime"><UserRoundIcon className="size-4" /></span></span>
          ) : (
            <span className="flex items-center gap-2">
              <span className="hidden rounded-full bg-[#1a1714]/[0.06] px-3 py-1.5 text-[12px] text-[#665c52] sm:inline">حالت مهمان</span>
              <button type="button" onClick={() => setLogin(true)} className="flex items-center gap-1.5 rounded-full bg-[#1a1714] px-4 py-2 text-[13px] text-[#f7f2ea]"><LogInIcon className="size-4" />ورود</button>
            </span>
          )}
        </header>
        {live ? (
          <LiveThread key={live} query={live} area={area} onScenario={pick} onAsk={setLive} />
        ) : (
          <Thread key={sc.id} sc={sc} step={d.step} advance={d.advance} onAsk={(q) => { const hit = matchScenario(q); if (hit) pick(hit); else setLive(q); }} interactive={!d.embedded} />
        )}
      </main>
      {login && <LoginSheet onClose={() => setLogin(false)} onDone={() => { setUser(true); setLogin(false); }} />}
    </div>
  );
}

function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span className="relative flex size-9 items-center justify-center rounded-[12px] bg-[#1a1714] text-lime"><SearchIcon className="size-[18px]" strokeWidth={2.6} /><span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-lime ring-2 ring-[#f3ede3]" /></span>
      <b className="font-display text-[24px] leading-none">جویا</b>
    </span>
  );
}

function Sidebar({ open, onClose, user, onLogin, current, onPick }: { open: boolean; onClose: () => void; user: boolean; onLogin: () => void; current: string | null; onPick: (id: string) => void }) {
  return (
    <>
      {open && <button type="button" aria-label="بستن منو" onClick={onClose} className="fixed inset-0 z-40 bg-black/30 lg:hidden" />}
      <aside className={cn("fixed inset-y-0 start-0 z-50 flex w-[272px] flex-col gap-4 bg-[#1a1714] p-4 text-[#f1eadf] transition-transform lg:static lg:translate-x-0", open ? "translate-x-0" : "translate-x-full lg:translate-x-0")}>
        <div className="flex items-center justify-between"><span className="[&_b]:text-[#f7f2ea]"><Logo /></span><button type="button" onClick={onClose} aria-label="بستن" className="lg:hidden"><XIcon className="size-5" /></button></div>
        <button type="button" onClick={() => onPick(JOOYA_SCENARIOS[0].id)} className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2.5 text-[14px] hover:bg-white/15"><PlusIcon className="size-4" />جستجوی تازه</button>
        <div className="flex flex-col gap-1">
          <span className="px-1 text-[12px] text-[#b3a797]">نمونه‌ها</span>
          {JOOYA_SCENARIOS.map((s) => (
            <button key={s.id} type="button" onClick={() => onPick(s.id)} className={cn("truncate rounded-xl px-3 py-2 text-start text-[13px]", current === s.id ? "bg-[#2f2924] text-lime" : "hover:bg-white/5")}>{s.title}</button>
          ))}
        </div>
        <div className="mt-auto flex flex-col gap-1">
          <span className="flex items-center gap-1.5 px-1 text-[12px] text-[#b3a797]"><HistoryIcon className="size-3.5" />تاریخچه</span>
          {user ? (
            ["بلیت قطار مشهد برای جمعه", "قیمت ایرفرایر فیلیپس", "داروخانه‌ی شبانه‌روزی ونک"].map((h) => <span key={h} className="truncate rounded-xl px-3 py-2 text-[13px] text-[#d9ccb8]">{h}</span>)
          ) : (
            <div className="rounded-2xl bg-white/5 p-3 text-[12px] leading-6 text-[#b3a797]">
              بدون ورود هم می‌توانید جستجو کنید. برای نگه داشتن تاریخچه و ترجیح‌ها وارد شوید.
              <button type="button" onClick={onLogin} className="mt-2 block rounded-full bg-lime px-3 py-1.5 font-bold text-[#1a1714]">ورود</button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function AreaPicker({ area, setArea }: { area: string; setArea: (a: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-1.5 rounded-full bg-[#fbf8f3] px-3 py-1.5 text-[13px] shadow-sm"><MapPinIcon className="size-4" /><span className="whitespace-nowrap"><span className="max-sm:hidden">{area}</span><span className="sm:hidden">{area.split(" · ")[1]}</span></span><ChevronDownIcon className="size-3.5" /></button>
      {open && (
        <span className="demo-rise absolute start-0 top-full z-30 mt-1 flex w-52 flex-col rounded-2xl bg-[#fbf8f3] p-1.5 shadow-lg">
          {AREAS.map((a) => <button key={a} type="button" onClick={() => { setArea(a); setOpen(false); }} className={cn("rounded-xl px-3 py-2 text-start text-[13px]", a === area ? "bg-lime" : "hover:bg-[#1a1714]/5")}>{a}</button>)}
        </span>
      )}
    </span>
  );
}

function LoginSheet({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [code, setCode] = useState(false);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="demo-sheet w-full max-w-[400px] rounded-t-[28px] bg-[#fbf8f3] p-6 sm:rounded-[28px]">
        <b className="block text-[18px]">ورود به جویا</b>
        <span className="mb-4 block text-[13px] text-[#665c52]">ورود نمایشی است؛ شماره‌ی واقعی گرفته نمی‌شود.</span>
        <span dir="ltr" className="block rounded-2xl bg-[#f3ede3] px-4 py-3 text-right tracking-widest">0912 ••• 4567</span>
        {code && <span dir="ltr" className="demo-rise mt-2 block rounded-2xl bg-[#f3ede3] px-4 py-3 text-center tracking-[0.5em]">• • • •</span>}
        <button type="button" onClick={() => (code ? onDone() : setCode(true))} className="mt-4 w-full rounded-full bg-[#1a1714] py-3 font-bold text-[#f7f2ea]">{code ? "ورود" : "دریافت کد"}</button>
      </div>
    </div>
  );
}

/* ---------------- the thread ---------------- */
function Thread({ sc, step, advance, onAsk, interactive }: { sc: JScenario; step: number; advance: () => void; onAsk: (q: string) => void; interactive: boolean }) {
  const at = (id: string) => sc.steps.findIndex((s) => s.id === id);
  const reached = (id: string) => { const i = at(id); return i >= 0 && step >= i; };
  const now = sc.steps[step]?.id;
  const [typed, setSent] = useState(false);
  const sent = step > at("ask") || (now === "ask" && typed);
  const empty = now === "hi" || (now === "ask" && !sent && sc.mode !== "voice");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {empty ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 pb-6">
          <span className="demo-rise flex flex-col items-center gap-2 text-center">
            <SparklesIcon className="size-7" />
            <b className="font-display text-[34px] leading-tight md:text-[44px]">امروز دنبال چی هستی؟</b>
            <span className="max-w-md text-[14px] text-[#665c52]">غذا، سفر، خرید، مسیر یا هر نیاز روزمره؛ به زبان خودت بپرس. جویا از سرویس‌های ایرانی جواب را کنار هم می‌آورد.</span>
          </span>
          <div className="w-full max-w-[720px]"><Composer sc={sc} typing={now === "ask"} onSent={() => setSent(true)} onAsk={onAsk} interactive={interactive} /></div>
          <div className="grid w-full max-w-[720px] grid-cols-1 gap-2 sm:grid-cols-2">
            {JOOYA_SCENARIOS.slice(0, 4).map((s) => <span key={s.id} className="rounded-2xl bg-[#fbf8f3] px-4 py-3 text-[13px] leading-6 text-[#665c52] shadow-sm"><b className="block text-[#1a1714]">{s.title}</b>{s.ask.slice(0, 54)}…</span>)}
          </div>
        </div>
      ) : (
        <>
          <FollowScroll dep={`${sc.id}-${step}-${sent}`} className="px-4 md:px-8">
            <div className="mx-auto flex max-w-[1100px] flex-col gap-4 pb-6 pt-2">
              {(sent || sc.mode === "voice") && <Ask sc={sc} now={now} sent={sent} onSent={() => setSent(true)} />}
              {reached("think") && <Think sc={sc} done={reached("answer")} />}
              {reached("answer") && <Answer sc={sc} refine={reached("refine")} detail={reached("detail")} now={now} advance={advance} />}
            </div>
          </FollowScroll>
          <div className="mx-auto w-full max-w-[820px] shrink-0 px-3 pb-4 md:px-8"><Composer sc={sc} typing={false} onSent={() => {}} onAsk={onAsk} interactive={interactive} /></div>
        </>
      )}
    </div>
  );
}

function Composer({ sc, typing, onSent, onAsk, interactive }: { sc: JScenario; typing: boolean; onSent: () => void; onAsk: (q: string) => void; interactive: boolean }) {
  const [text, setText] = useState("");
  const [rec, setRec] = useState(false);
  const submit = () => { const q = text.trim(); if (q) { setText(""); onAsk(q); } };
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex flex-col gap-2 rounded-[28px] bg-[#fbf8f3] p-2 shadow-[0_12px_32px_-16px_rgba(26,23,20,.4)] ring-1 ring-[#1a1714]/10">
      {typing && sc.mode === "image" && <span className="demo-pop ms-2 mt-1 flex w-fit items-center gap-2 rounded-2xl bg-[#f3ede3] p-1.5 pe-3 text-[12px]"><Art kind="sneaker" className="size-12 rounded-xl" tone="cream" />kafsh.jpg</span>}
      <div className="flex items-end gap-1.5">
        <span className="min-h-[46px] flex-1 px-3 py-3 text-[15px] leading-6">
          {typing && sc.mode !== "voice" ? <TypeText text={sc.ask} speed={30} onDone={() => setTimeout(onSent, 400)} /> : interactive ? (
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={rec ? "در حال شنیدن…" : "هر چی لازم داری بپرس…"} aria-label="جستجو" className="w-full bg-transparent outline-none placeholder:text-[#8a7d6d]" />
          ) : <span className="text-[#8a7d6d]">هر چی لازم داری بپرس…</span>}
        </span>
        <button type="button" aria-label="ارسال عکس" className="flex size-11 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><ImageIcon className="size-5" /></button>
        <VoiceButton active={rec} onText={(t) => { setText(t); setRec(false); }} onStart={() => setRec(true)} disabled={!interactive} />
        <button type="submit" aria-label="جستجو" className={cn("flex size-11 items-center justify-center rounded-full", typing || text ? "bg-lime" : "bg-[#1a1714] text-[#f7f2ea]")}><ArrowUpIcon className="size-5" /></button>
      </div>
    </form>
  );
}

/** Real speech-to-text where the browser offers it (fa-IR); otherwise a ready sample sentence so the demo never stalls. */
function VoiceButton({ active, onText, onStart, disabled }: { active: boolean; onText: (t: string) => void; onStart: () => void; disabled: boolean }) {
  const start = () => {
    onStart();
    type SR = { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onerror: () => void; onend: () => void; start: () => void };
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    const fallback = () => setTimeout(() => onText("از متروی آزادی چطور برم متروی تجریش؟"), 1800);
    if (!Ctor) return fallback();
    try {
      const r = new Ctor(); r.lang = "fa-IR"; r.interimResults = false;
      let got = false;
      r.onresult = (e) => { got = true; onText(e.results[0][0].transcript); };
      r.onerror = () => { if (!got) fallback(); };
      r.onend = () => { if (!got) fallback(); };
      r.start();
    } catch { fallback(); }
  };
  return (
    <button type="button" onClick={start} disabled={disabled} aria-label="جستجوی صوتی" className={cn("flex size-11 items-center justify-center rounded-full", active ? "demo-tap bg-[#b42318] text-white" : "text-[#665c52] hover:bg-[#1a1714]/5")}><MicIcon className="size-5" /></button>
  );
}

function Ask({ sc, now, sent, onSent }: { sc: JScenario; now?: string; sent: boolean; onSent: () => void }) {
  if (sc.mode === "voice" && !sent) return <VoiceCapture text={sc.ask} active={now === "ask"} onSent={onSent} />;
  return (
    <UserBubble className="flex flex-col gap-2">
      {sc.mode === "image" && <Art kind="sneaker" className="h-36 w-52 rounded-2xl" tone="cream" />}
      <span className="flex items-start gap-2">{sc.mode === "voice" && <MicIcon className="mt-1 size-4 shrink-0 text-lime" />}{sc.ask}</span>
    </UserBubble>
  );
}

function VoiceCapture({ text, active, onSent }: { text: string; active: boolean; onSent: () => void }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = [setTimeout(() => setPhase(1), 2400), setTimeout(() => setPhase(2), 4600), setTimeout(onSent, 5200)];
    return () => t.forEach(clearTimeout);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="demo-rise ms-auto flex w-full max-w-[420px] flex-col gap-3 rounded-[26px] bg-[#1a1714] p-4 text-[#f7f2ea]">
      <span className="flex items-center gap-3">
        <span className={cn("flex size-11 items-center justify-center rounded-full", phase === 0 ? "demo-tap bg-[#b42318]" : "bg-lime text-[#1a1714]")}><MicIcon className="size-5" /></span>
        <span className="flex h-8 flex-1 items-center gap-[3px]" aria-hidden>
          {Array.from({ length: 28 }, (_, i) => <span key={i} className={cn("w-[3px] rounded-full bg-lime", phase === 0 && "voice-bar")} style={{ height: phase === 0 ? undefined : `${6 + ((i * 37) % 19)}px`, animationDelay: `${(i % 7) * 90}ms` }} />)}
        </span>
        <span className="text-[12px] text-[#b3a797]">{phase === 0 ? "در حال شنیدن…" : "۰:۰۳"}</span>
      </span>
      {phase >= 1 && (
        <span className="demo-rise flex flex-col gap-1 rounded-2xl bg-white/10 p-3 text-[15px]">
          <span className="text-[11px] text-[#b3a797]">متن تشخیص‌داده‌شده (قبل از ارسال قابل ویرایش)</span>
          <TypeText text={text} speed={26} />
        </span>
      )}
      {phase >= 2 && <span className="demo-tap w-fit self-end rounded-full bg-lime px-4 py-1.5 text-[13px] font-bold text-[#1a1714]">ارسال</span>}
    </div>
  );
}

function Think({ sc, done }: { sc: JScenario; done: boolean }) {
  return (
    <BotBubble className="w-full max-w-[600px]">
      <span className="mb-2 flex items-center gap-2 text-[13px] text-[#665c52]">{sc.mode === "image" ? "از روی عکس:" : "فهمیدم:"} {!done && <Dots />}</span>
      <span className="mb-3 flex flex-wrap gap-1.5">{sc.intent.map((n, i) => <span key={n} className="demo-pop rounded-full bg-lime px-2.5 py-1 text-[13px] font-semibold" style={{ animationDelay: `${i * 120}ms` }}>{n}</span>)}</span>
      <SourceScan sources={sc.sources} done={done} />
    </BotBubble>
  );
}

function Answer({ sc, refine, detail, now, advance }: { sc: JScenario; refine: boolean; detail: boolean; now?: string; advance: () => void }) {
  const [picked, setActive] = useState<string | undefined>();
  const shown = useMemo(() => (refine && sc.refine ? sc.cards.filter((c) => sc.refine!.keep.includes(c.id)) : sc.cards), [refine, sc]);
  const active = picked && shown.some((c) => c.id === picked) ? picked : refine && sc.refine ? sc.refine.keep[0] : sc.cards[0]?.id;
  const sources = [...new Set(sc.cards.map((c) => c.source.split(" · ")[0]))];
  return (
    <div className="flex flex-col gap-3">
      <div className="demo-rise rounded-[26px] bg-[#fbf8f3] p-4 shadow-sm md:p-5">
        <span className="mb-1.5 flex items-center gap-2 text-[12px] font-bold text-[#665c52]"><SparklesIcon className="size-4" />خلاصه</span>
        <p className="text-[15px] leading-7 md:text-[16px]">{sc.summary}</p>
        {sc.view === "poem" && <Poem />}
        <span className="mt-2 flex flex-wrap gap-1.5">{(sources.length ? sources : sc.sources.map((s) => s.name)).map((s) => <SourceChip key={s} name={s} />)}</span>
      </div>

      {sc.filters && (
        <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {sc.filters.map((f) => {
            const on = refine ? f.label === sc.refine?.label : f.on;
            return <Tap key={f.label} on={!refine && now === "answer" && f.label === sc.refine?.label} onClick={advance} className={cn("whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px]", on ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#fbf8f3] shadow-sm")}>{f.label}</Tap>;
          })}
        </div>
      )}
      {refine && sc.refine && <BotBubble>{sc.refine.note}</BotBubble>}

      {(sc.view === "map-cards" || sc.view === "stays") && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.1fr_1fr]">
          <TehranMap className="aspect-[4/3] w-full rounded-[26px] lg:sticky lg:top-0" me={sc.view === "map-cards" ? PLACES.shahrak : undefined}
            pins={shown.filter((c) => c.pin).map((c) => ({ id: c.id, x: c.pin!.x, y: c.pin!.y, label: c.title, price: c.title }))}
            active={active} onPin={setActive} focus={sc.view === "stays" ? { x: 105, y: 64, z: 1.6 } : { x: 70, y: 115, z: 1.5 }} />
          <ul className="flex flex-col gap-2">
            {shown.map((c, i) => <ResultRow key={c.id} c={c} i={i} active={active === c.id} onClick={() => { setActive(c.id); if (now === "refine" || (!sc.refine && now === "answer")) advance(); }} pulse={(now === "refine" || (!sc.refine && now === "answer")) && active === c.id} />)}
          </ul>
        </div>
      )}
      {sc.view === "cards" && (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {shown.map((c, i) => (
            <li key={c.id} className="demo-rise flex flex-col overflow-hidden rounded-[22px] bg-[#fbf8f3] shadow-sm" style={{ animationDelay: `${i * 90}ms` }}>
              <Art kind={c.art} tone={c.tone} className="h-32" />
              <span className="flex flex-1 flex-col gap-1 p-3"><b className="text-[14px] leading-6">{c.title}</b><span className="text-[12px] text-[#665c52]">{c.sub}</span><b className="mt-auto pt-1 text-[16px]">{c.price}</b><SourceChip name={c.source} when={c.when} className="w-fit" /></span>
              {now === "refine" && c.id === sc.refine?.keep[0] && <Tap on onClick={advance} className="m-3 mt-0 rounded-full bg-[#1a1714] py-2 text-[13px] text-[#f7f2ea]">مقایسه‌ی قیمت</Tap>}
            </li>
          ))}
        </ul>
      )}
      {sc.view === "route" && <Route />}
      {sc.view === "stays" && refine && sc.compare && <Compare c={sc.compare} />}
      {sc.view === "stays" && now === "answer" && <Tap on onClick={advance} className="w-fit rounded-full bg-[#1a1714] px-4 py-2 text-[13px] text-[#f7f2ea]">مقایسه‌ی این سه</Tap>}
      {detail && sc.detail && <Detail d={sc.detail} />}
    </div>
  );
}

function ResultRow({ c, i, active, onClick, pulse }: { c: Card; i: number; active: boolean; onClick: () => void; pulse: boolean }) {
  return (
    <li className="demo-rise" style={{ animationDelay: `${i * 90}ms` }}>
      <button type="button" onClick={onClick} className={cn("flex w-full gap-3 rounded-[22px] bg-[#fbf8f3] p-2.5 text-start shadow-sm transition", active && "ring-2 ring-[#1a1714]", pulse && "demo-tap")}>
        <Art kind={c.art} tone={c.tone} className="size-20 shrink-0 rounded-2xl" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <b className="text-[15px]">{c.title}</b>
          <span className="truncate text-[12px] text-[#665c52]">{c.sub}</span>
          {c.meta && <span className="flex flex-wrap gap-x-2 text-[12px] text-[#665c52]">{c.meta.map((m) => <span key={m}>{m}</span>)}</span>}
          <span className="mt-auto flex items-center justify-between gap-2"><b className="text-[14px]">{c.price}</b><SourceChip name={c.source} when={c.when} /></span>
        </span>
      </button>
    </li>
  );
}

function Compare({ c }: { c: NonNullable<JScenario["compare"]> }) {
  return (
    <div className="demo-rise overflow-x-auto rounded-[26px] bg-[#1a1714] p-4 text-[#f7f2ea]">
      <table className="w-full min-w-[440px] text-[13px]">
        <thead><tr><th className="pb-2 text-start font-normal text-[#b3a797]" />{c.cols.map((h, i) => <th key={h} className={cn("pb-2 text-center", i === 0 && "text-lime")}>{h}</th>)}</tr></thead>
        <tbody>{c.rows.map(([k, ...v], r) => <tr key={k} className="demo-rise border-t border-white/10" style={{ animationDelay: `${r * 100}ms` }}><td className="py-2 text-[#b3a797]">{k}</td>{v.map((x, i) => <td key={i} className={cn("py-2 text-center", i === 0 && "font-bold text-lime")}>{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Detail({ d }: { d: NonNullable<JScenario["detail"]> }) {
  const [note, setNote] = useState(false);
  return (
    <div className="demo-sheet flex flex-col gap-2 rounded-[26px] bg-[#fbf8f3] p-4 shadow-[0_-12px_40px_-20px_rgba(26,23,20,.4)]">
      <b className="text-[16px]">{d.title}</b>
      <dl className="flex flex-col gap-1.5 text-[14px]">{d.lines.map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-[#1a1714]/[0.06] pb-1.5 last:border-0"><dt className="text-[#665c52]">{k}</dt><dd className="text-end font-semibold">{v}</dd></div>)}</dl>
      <button type="button" onClick={() => setNote(true)} className="mt-1 flex items-center justify-center gap-2 rounded-full bg-[#1a1714] py-3 text-[14px] font-bold text-[#f7f2ea]">{d.cta}<ExternalLinkIcon className="size-4" /></button>
      {note && <span className="demo-rise text-center text-[12px] text-[#665c52]">در نسخه‌ی نمایشی، صفحه‌ی سرویس باز نمی‌شود.</span>}
    </div>
  );
}

function Route() {
  const azadi = PLACES.azadi, darv = PLACES.darvazeh, taj = PLACES.tajrish;
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_1fr]">
      <TehranMap className="aspect-[4/3] w-full rounded-[26px]" focus={{ x: 135, y: 120, z: 1.1 }}
        lines={[{ points: [[azadi.x, azadi.y], [140, 203], [darv.x, darv.y]], color: "#e8b700", width: 4 }, { points: [[darv.x, darv.y], [200, 160], [203, 98], [205, 50], [taj.x, taj.y]], color: "#d33f2f", width: 4 }]}
        pins={[{ id: "a", x: azadi.x, y: azadi.y, label: "آزادی", tone: "sand" }, { id: "d", x: darv.x, y: darv.y, label: "تعویض خط" }, { id: "t", x: taj.x, y: taj.y, label: "تجریش", tone: "sand" }]} active="t" />
      <ol className="flex flex-col gap-2 rounded-[26px] bg-[#fbf8f3] p-4 text-[14px] shadow-sm">
        <li className="flex items-center gap-2 text-[22px] font-black"><ClockIcon className="size-5" />۵۵ دقیقه</li>
        {[["#e8b700", "خط ۴", "آزادی ← دروازه دولت", "۸ ایستگاه · ۱۸ دقیقه"], ["#8a7d6d", "پیاده", "تعویض خط در دروازه دولت", "۵ دقیقه"], ["#d33f2f", "خط ۱", "دروازه دولت ← تجریش", "۱۴ ایستگاه · ۳۲ دقیقه"]].map(([c, l, t, m], i) => (
          <li key={l} className="demo-rise flex gap-3" style={{ animationDelay: `${i * 150}ms` }}>
            <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-white" style={{ background: c }}><TrainFrontIcon className="size-4" /></span>
            <span className="flex flex-col"><b>{l} · {t}</b><span className="text-[12px] text-[#665c52]">{m}</span></span>
          </li>
        ))}
        <SourceChip name="نشان · مسیریابی حمل‌ونقل عمومی" className="mt-1 w-fit" />
      </ol>
    </div>
  );
}

function Poem() {
  const lines = ["الا یا ایها الساقی ادر کاسا و ناولها", "که عشق آسان نمود اول ولی افتاد مشکل‌ها", "به بوی نافه‌ای کاخر صبا زان طره بگشاید", "ز تاب جعد مشکینش چه خون افتاد در دل‌ها", "مرا در منزل جانان چه امن عیش چون هر دم", "جرس فریاد می‌دارد که بربندید محمل‌ها"];
  return (
    <div className="my-3 rounded-2xl bg-[#1a1714] p-5 text-center font-display text-[19px] leading-[2.1] text-[#f7f2ea]">
      {[0, 2, 4].map((i) => <p key={i} className="demo-rise mb-3 last:mb-0" style={{ animationDelay: `${i * 300}ms` }}><span className="block">{lines[i]}</span><span className="block text-[#d9ccb8]">{lines[i + 1]}</span></p>)}
      <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-sans text-[12px]"><Volume2Icon className="size-4" />خوانش در گنجور</span>
    </div>
  );
}

export const scenarioList: Scenario[] = JOOYA_SCENARIOS;
