"use client";
import { useEffect, useState } from "react";
import { AlertCircleIcon, ArrowUpLeftIcon, ImageIcon, RadioIcon, TagIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LiveAnswer } from "@/server/jooya/live";
import { fa, SourceChip, SourceScan } from "../ui/bits";
import { BotBubble, FollowScroll, UserBubble } from "../ui/chat";
import { JOOYA_SCENARIOS } from "./data";

type Turn = { q: string; ctx: "sell" | "buy" | null };
const million = (n: number) => `${(Math.round(n / 100_000) / 10).toLocaleString("fa-IR")} میلیون`;

/**
 * «زنده»: a real conversation over read-only services. The server reads the words first; when something is missing
 * (selling: model and age) it asks once, then searches (Divar to sell, Digikala + Torob to buy). Failures are said.
 */
export function LiveThread({ query, area, onScenario }: { query: string; area: string; onScenario: (id: string) => void; onAsk?: (q: string) => void }) {
  const [turns, setTurns] = useState<Turn[]>([{ q: query, ctx: null }]);
  const [answers, setAnswers] = useState<Record<number, LiveAnswer | "error">>({});
  const [text, setText] = useState("");
  const last = answers[turns.length - 1];
  const pending = last === undefined;
  const say = (q: string) => {
    const v = q.trim();
    if (!v || pending) return;
    const prev = answers[turns.length - 1];
    const ctx = prev && prev !== "error" && prev.kind === "ask" ? prev.intent : null;
    setTurns((t) => [...t, { q: v, ctx }]);
    setText("");
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <FollowScroll dep={`${turns.length}-${Object.keys(answers).length}`} className="px-4 md:px-8">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-4 pb-6 pt-2">
          {turns.map((t, i) => (
            <TurnView key={i} turn={t} area={area} onAnswer={(a) => setAnswers((m) => ({ ...m, [i]: a }))} answer={answers[i]} onChip={say} onScenario={onScenario} latest={i === turns.length - 1} />
          ))}
        </div>
      </FollowScroll>
      <form onSubmit={(e) => { e.preventDefault(); say(text); }} className="mx-auto mb-4 flex w-[calc(100%-1.5rem)] max-w-[820px] items-center gap-2 rounded-[28px] bg-[#fbf8f3] p-2 ps-4 shadow-[0_12px_32px_-16px_rgba(26,23,20,.4)] ring-1 ring-[#1a1714]/10">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={last && last !== "error" && last.kind === "ask" ? "جواب بدید…" : "سؤال بعدی…"} aria-label="پیام" className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] outline-none" />
        <button type="button" aria-label="ارسال عکس" title="ارسال عکس در نسخه‌ی بعد" className="flex size-10 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><ImageIcon className="size-5" /></button>
        <button type="submit" disabled={pending} className={cn("rounded-full px-4 py-2.5 text-[14px] font-bold disabled:opacity-50", text ? "bg-lime" : "bg-[#1a1714] text-[#f7f2ea]")}>بپرس</button>
      </form>
    </div>
  );
}

function TurnView({ turn, area, answer, onAnswer, onChip, onScenario, latest }: { turn: Turn; area: string; answer?: LiveAnswer | "error"; onAnswer: (a: LiveAnswer | "error") => void; onChip: (q: string) => void; onScenario: (id: string) => void; latest: boolean }) {
  useEffect(() => {
    if (answer !== undefined) return;
    let off = false;
    const u = `/api/jooya/live?q=${encodeURIComponent(turn.q)}${turn.ctx ? `&ctx=${turn.ctx}` : ""}`;
    fetch(u, { signal: AbortSignal.timeout(20000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: LiveAnswer) => { if (!off) onAnswer(j); })
      .catch(() => { if (!off) onAnswer("error"); });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one request per turn
  }, []);
  const a = answer && answer !== "error" ? answer : null;
  const failed = answer === "error" || (a?.kind === "results" && a.items.length === 0);
  return (
    <>
      <UserBubble>{turn.q}</UserBubble>
      {(answer === undefined || a?.kind === "results") && (
        <BotBubble className="w-full max-w-[600px]">
          <span className="mb-2 flex items-center gap-2 text-[13px] text-[#665c52]"><RadioIcon className="size-4 text-[#b42318]" />جستجوی زنده · {area}</span>
          {a?.kind === "results" && <span className="mb-2 flex flex-wrap gap-1.5">{a.understood.map((u) => <span key={u} className="rounded-full bg-lime px-2.5 py-0.5 text-[12px] font-semibold">{u}</span>)}</span>}
          <SourceScan sources={a?.kind === "results" ? a.sources.map((s) => ({ name: s.name, what: s.ok ? `${fa(s.ms)} میلی‌ثانیه` : "در دسترس نبود" })) : [{ name: "در حال خواندن سؤال", what: "" }]} done={!!a} />
        </BotBubble>
      )}
      {a?.kind === "ask" && (
        <BotBubble className="w-full max-w-[600px]">
          <span className="block text-[15px] leading-7">{a.question}</span>
          {latest && <span className="mt-3 flex flex-wrap gap-1.5">{a.chips.map((c) => <button key={c} type="button" onClick={() => onChip(c)} className="rounded-full bg-[#1a1714] px-3 py-1.5 text-[12px] text-[#f7f2ea]">{c}</button>)}</span>}
        </BotBubble>
      )}
      {a?.kind === "results" && a.intent === "sell" && a.range && (
        <BotBubble className="w-full max-w-[600px]">
          <span className="mb-1 flex items-center gap-2 text-[13px] text-[#665c52]"><TagIcon className="size-4" />قیمت پیشنهادی از {fa(a.range.n)} آگهی مشابه در دیوار</span>
          <b className="block text-[22px]">{million(a.range.low)} تا {million(a.range.high)}</b>
          <span className="text-[14px]">برای فروش سریع‌تر حدود <b>{million(a.range.mid)}</b> بگذارید. آگهی را خودتان در دیوار ثبت می‌کنید.</span>
        </BotBubble>
      )}
      {a?.kind === "results" && a.items.length > 0 && (
        <>
          <BotBubble>{a.intent === "sell" ? `${fa(a.items.length)} آگهی مشابه، همین الان از دیوار:` : `${fa(a.items.length)} نتیجه‌ی مرتبط، قیمت‌ها همین الان از خود سرویس‌ها:`}</BotBubble>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {a.items.map((it, i) => (
              <li key={`${it.url}-${i}`} className="demo-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <a href={it.url} target="_blank" rel="noreferrer" className="group relative flex h-full gap-3 rounded-[22px] bg-[#fbf8f3] p-3 shadow-sm hover:ring-1 hover:ring-[#1a1714]/20">
                  {/* eslint-disable-next-line @next/next/no-img-element -- live image from the service */}
                  {it.image ? <img src={it.image} alt="" className="size-20 shrink-0 rounded-2xl bg-white object-contain" /> : <span className="size-20 shrink-0 rounded-2xl bg-[#e7dccb]" />}
                  <span className="flex min-w-0 flex-1 flex-col gap-1 pe-10">
                    <b className="line-clamp-2 text-[13px] leading-6">{it.title}</b>
                    <b className="text-[14px]">{it.price ? `${fa(it.price)} تومان` : "قیمت ندارد"}</b>
                    <span className="mt-auto flex flex-wrap items-center gap-1"><SourceChip name={it.source} when={it.place ?? "همین حالا"} />{it.shops ? <span className="text-[11px] text-[#665c52]">{fa(it.shops)} فروشگاه</span> : null}</span>
                  </span>
                  <span aria-hidden className="absolute end-3 top-3 flex size-9 items-center justify-center rounded-full bg-[#1a1714]/[0.06] text-[#1a1714] transition group-hover:bg-lime"><ArrowUpLeftIcon className="size-[18px]" /></span>
                  <span className="sr-only">باز کردن در {it.source}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      {failed && (
        <BotBubble className="w-full max-w-[600px]">
          <span className="mb-2 flex items-center gap-2 font-bold"><AlertCircleIcon className="size-4" />{answer === "error" ? "اتصال زنده الان جواب نداد" : "نتیجه‌ی مرتبطی پیدا نشد"}</span>
          <span className="block text-[14px] leading-7 text-[#665c52]">
            {a?.kind === "results" ? a.sources.map((s) => `${s.name}: ${s.ok ? "بدون نتیجه‌ی مرتبط" : "در دسترس نبود"}`).join(" · ") : "سرویس‌ها جواب ندادند."} می‌تونید دقیق‌تر بپرسید، یا یکی از نمونه‌های آماده را ببینید:
          </span>
          <span className="mt-2 flex flex-wrap gap-1.5">{JOOYA_SCENARIOS.slice(0, 4).map((s) => <button key={s.id} type="button" onClick={() => onScenario(s.id)} className="rounded-full bg-[#1a1714] px-3 py-1.5 text-[12px] text-[#f7f2ea]">{s.title}</button>)}</span>
        </BotBubble>
      )}
    </>
  );
}
