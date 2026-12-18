"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpIcon, ClockIcon, ExternalLinkIcon, ImageIcon, MenuIcon, MicIcon, SparklesIcon, TrainFrontIcon, Volume2Icon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import { useAppDriver } from "../player";
import type { Scenario } from "../types";
import { Art } from "../ui/art";
import { SourceChip, SourceScan } from "../ui/bits";
import { BotBubble, Dots, FollowScroll, Tap, UserBubble } from "../ui/chat";
import { PLACES, TehranMap } from "../ui/map";
import { TypeText } from "../ui/type-text";
import { JOOYA_SCENARIOS, type Card, type JScenario } from "./data";
import { LiveThread } from "./live";
import { PLAYS, type PlayStep } from "./demo-play";
import { AREAS, AreaChip, COORDS, Logo, Sidebar, type Sheet } from "./shell";
import { Sheets } from "./sheets";
import { catOf, store, titleOf, useJooya, type Convo, type Turn } from "./store";
import { JooyaComposer, type Outgoing } from "./composer";

const SUGGEST = ["کفش پیاده‌روی زنانه تا ۵ میلیون", "یخچالم کهنه شده، می‌خوام بفروشمش", "تولد دوستمه؛ یه کادو و یه رستوران خوب برای شام", "سرخ‌کن بدون روغن تا ۸ میلیون", "ویلا شمال برای آخر هفته", "کافه‌ی آرام نزدیک من"];

export function JooyaApp() {
  const d = useAppDriver(JOOYA_SCENARIOS);
  const { me, convos } = useJooya();
  const [convo, setConvo] = useState<Convo | null>(null);
  const [scripted, setScripted] = useState(false);
  const [play, setPlay] = useState<PlayStep[] | undefined>();
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const area = AREAS[me.areaIndex] ?? AREAS[0];
  const ask = (m: Outgoing) => { setPlay(undefined); setScripted(false); setMenu(false); setConvo({ id: `c${Date.now().toString(36)}`, title: titleOf(m.text), cat: "chat", at: Date.now(), turns: [{ user: m }] }); };
  const [paidInfo, setPaidInfo] = useState<{ ok: boolean; ref: string; amount: number } | null>(null);
  useEffect(() => {
    if (!d.ready) return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const paid = params.get("paid");
    if (paid) setTimeout(() => setPaidInfo(paid === "1" ? { ok: true, ref: params.get("ref") ?? "", amount: Number(params.get("amount") ?? 0) } : { ok: false, ref: "", amount: 0 }), 0);
    // ?s= plays a scripted sample (presentation, snapshot); otherwise the real app.
    const p = PLAYS[params.get("play") ?? ""];
    const t = setTimeout(() => {
      if (p) { d.local.pause(); setPlay(p.steps); setConvo({ id: "play", title: p.title, cat: "chat", at: Date.now(), turns: [] }); }
      else if (d.embedded || params.get("s")) setScripted(true);
      else {
        d.local.pause();
        if (q) ask({ text: q });
        else {
          // switching the device on the stage reloads the app: reopen the conversation that was on screen (Ava, Dec 17)
          const open = (() => { try { return sessionStorage.getItem("jooya:open"); } catch { return null; } })();
          const c = open ? convos.find((x) => x.id === open) : undefined;
          if (c) setConvo({ ...c, turns: c.turns.map((t, i) => (i === c.turns.length - 1 && t.answer === undefined ? { ...t, answer: "error" as const } : t)) });
        }
      }
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once when ready
  }, [d.ready, d.embedded]);
  if (!d.ready) return <div className="h-dvh bg-[#f3ede3]" />;
  try { if (convo && !play) sessionStorage.setItem("jooya:open", convo.id); else if (!convo) sessionStorage.removeItem("jooya:open"); } catch { /* private mode */ }
  const sc = d.scenario as JScenario;
  const save = (turns: Turn[]) => { if (convo && !play) store.upsert({ ...convo, turns, cat: catOf(turns), at: Date.now(), title: store.titleFor(convo.id) ?? convo.title }); };
  return (
    <div className="flex h-dvh overflow-hidden bg-[#f3ede3] text-[#1a1714]">
      <Sidebar open={menu} onClose={() => setMenu(false)} active={convo?.id ?? null} onNew={() => { setPlay(undefined); setConvo(null); setScripted(false); setMenu(false); }} onOpen={(c) => { setPlay(undefined); setScripted(false); setConvo(c); setMenu(false); }} onSheet={setSheet} />
      <main className="relative flex min-w-0 flex-1 flex-col">
        {paidInfo && (
          // back from the Zarinpal sandbox gateway
          <div role="status" className="demo-rise absolute inset-x-3 top-20 z-30 mx-auto flex max-w-[520px] items-start gap-3 rounded-[20px] bg-[#fbf8f3] p-4 shadow-[0_16px_40px_-20px_rgba(26,23,20,.5)] ring-1 ring-[#1a1714]/10">
            <span className={paidInfo.ok ? "mt-1 size-3 shrink-0 rounded-full bg-lime" : "mt-1 size-3 shrink-0 rounded-full bg-[#e9c46a]"} />
            <span className="flex flex-1 flex-col gap-1 text-[14px] leading-7">
              <b>{paidInfo.ok ? "پرداخت آزمایشی انجام شد" : "پرداخت انجام نشد"}</b>
              <span className="text-[13px] text-[#665c52]">{paidInfo.ok ? `${paidInfo.amount ? `${paidInfo.amount.toLocaleString("fa-IR")} تومان · ` : ""}کد پیگیری زرین‌پال: ${paidInfo.ref || "—"} · درگاه آزمایشی، بدون پرداخت واقعی` : "از درگاه برگشتید و پولی کم نشد. هر وقت خواستید دوباره امتحان کنید."}</span>
            </span>
            <button type="button" onClick={() => setPaidInfo(null)} aria-label="بستن" className="rounded-full px-2 text-[18px] leading-none text-[#665c52] hover:bg-[#1a1714]/5">×</button>
          </div>
        )}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(60%_100%_at_70%_0%,rgb(200_245_96/0.18),transparent_70%)]" />
        <header className="relative flex shrink-0 items-center gap-2 px-4 py-3 md:px-6 lg:hidden">
          <Logo />
          {/* the menu sits on the left on phones, like the products people already use (Ava, Dec 17) */}
          <button type="button" onClick={() => setMenu(true)} aria-label="منو" className="ms-auto flex size-10 items-center justify-center rounded-full hover:bg-[#1a1714]/5"><MenuIcon className="size-5" /></button>
        </header>
        {scripted ? (
          <Thread key={sc.id} sc={sc} step={d.step} advance={d.advance} onAsk={ask} interactive={!d.embedded} />
        ) : convo ? (
          <LiveThread key={convo.id} initial={convo.turns} area={{ name: area.split(" · ")[1], ...COORDS[area] }} prefs={me.prefs} onChange={save} lead={<AreaChip />} script={play} />
        ) : (
          <Home onAsk={ask} />
        )}
      </main>
      <Sheets sheet={sheet} onClose={() => setSheet(null)} />
    </div>
  );
}

/** The empty start: one question, the box, and shopping-first suggestions under it (Ava, Dec 16). */
function Home({ onAsk }: { onAsk: (m: Outgoing) => void }) {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 pb-8">
      <span className="demo-rise flex flex-col items-center gap-2 text-center">
        <b className="font-display text-[34px] leading-tight md:text-[44px]">امروز دنبال چی هستی؟</b>
        <span className="max-w-md text-[14px] leading-7 text-[#665c52]">به زبان خودت بگو؛ جویا می‌پرسد، از سرویس‌ها جمع می‌کند و قدم بعد را آماده می‌کند.</span>
      </span>
      <div className="w-full max-w-[720px]"><JooyaComposer onSend={onAsk} autoFocus lead={<AreaChip />} /></div>
      <div className="flex w-full max-w-[720px] flex-col gap-2">
        <span className="px-1 text-[12px] text-[#8a7d6d]">از خرید شروع کنید، یا یکی از این‌ها:</span>
        <span className="flex flex-wrap gap-2">{SUGGEST.map((s, i) => <button key={s} type="button" onClick={() => onAsk({ text: s })} className={cn("demo-rise rounded-full px-3.5 py-2 text-[13px] shadow-sm transition hover:-translate-y-0.5", i === 0 ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#fbf8f3] hover:bg-white")} style={{ animationDelay: `${i * 60}ms` }}>{s}</button>)}</span>
      </div>
    </div>
  );
}

/* ---------------- the thread ---------------- */
function Thread({ sc, step, advance, onAsk, interactive }: { sc: JScenario; step: number; advance: () => void; onAsk: (m: Outgoing) => void; interactive: boolean }) {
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

function Composer({ sc, typing, onSent, onAsk, interactive }: { sc: JScenario; typing: boolean; onSent: () => void; onAsk: (m: Outgoing) => void; interactive: boolean }) {
  // Not playing a sample: the real composer (text, voice, photo); whatever is asked goes to the live agent.
  if (interactive && !typing) return <JooyaComposer onSend={onAsk} autoFocus />;
  return <ScriptedComposer sc={sc} typing={typing} onSent={onSent} />;
}

/** While a sample plays: the ask types itself in; nothing here is interactive. */
function ScriptedComposer({ sc, typing, onSent }: { sc: JScenario; typing: boolean; onSent: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-[28px] bg-[#fbf8f3] p-2 shadow-[0_12px_32px_-16px_rgba(26,23,20,.4)] ring-1 ring-[#1a1714]/10">
      {typing && sc.mode === "image" && <span className="demo-pop ms-2 mt-1 flex w-fit items-center gap-2 rounded-2xl bg-[#f3ede3] p-1.5 pe-3 text-[12px]"><Art kind="sneaker" className="size-12 rounded-xl" tone="cream" />kafsh.jpg</span>}
      <div className="flex items-end gap-1">
        <span className="min-h-[46px] flex-1 px-3 py-3 text-[15px] leading-6">
          {typing && sc.mode !== "voice" ? <TypeText text={sc.ask} speed={30} onDone={() => setTimeout(onSent, 400)} /> : <span className="text-[#8a7d6d]">هر چی لازم داری بپرس…</span>}
        </span>
        <span className="flex size-11 items-center justify-center text-[#665c52]"><ImageIcon className="size-5" /></span>
        <span className="flex size-11 items-center justify-center text-[#665c52]"><MicIcon className="size-5" /></span>
        <span className={cn("flex size-11 items-center justify-center rounded-full", typing ? "bg-lime" : "bg-[#1a1714] text-[#f7f2ea]")}><ArrowUpIcon className="size-5" /></span>
      </div>
    </div>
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
