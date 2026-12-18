"use client";
import { useEffect, useRef, useState } from "react";
import { ShoppingCartIcon, ArrowUpLeftIcon, HeadphonesIcon, ShieldCheckIcon, SmartphoneIcon, ScreenGlassIcon, BedDoubleIcon, CalendarIcon, MapIcon, PlugZapIcon, RecycleIcon, ShoppingBagIcon, TicketIcon, BookOpenIcon, CakeIcon, CheckIcon, CoffeeIcon, CopyIcon, GiftIcon, StarIcon, TagIcon, ThumbsUpIcon, UtensilsIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import type { Answer, FormField, Prefs } from "@/server/jooya/agent";
import type { PlanAnswer } from "@/server/jooya/plan";
import { bundleText } from "@/server/jooya/bundle-text";
import type { Turn } from "./store";
import type { PlayStep } from "./demo-play";
import { fa } from "../ui/bits";
import { ActionCard, BotBubble, FollowScroll, UserBubble } from "../ui/chat";
import { JooyaComposer, type Outgoing } from "./composer";
import { PinMap } from "./pin-map";
import { BuyFlow } from "./buy";
import type { Item } from "@/server/jooya/services";

export type AreaInfo = { name: string; lat: number; lng: number };
const million = (n: number) => (n >= 1_000_000 ? `${(Math.round(n / 100_000) / 10).toLocaleString("fa-IR")} میلیون` : `${Math.round(n / 1000).toLocaleString("fa-IR")} هزار`);

/** The words an answer leaves in the conversation, for the agent to read the next turn in context. */
function asText(a?: Answer | "error") {
  if (!a || a === "error") return "";
  if (a.kind === "form") return `[form:${a.topic}] ${a.title} ${a.fields.map((f) => f.label).join("، ")}`;
  if (a.kind === "listing") return `[listing] ${a.adTitle}`;
  if (a.kind === "bundle") return bundleText(a);
  if (a.kind === "results") return `${a.chips.includes("دیوار") ? "[sell]" : "[results]"} ${a.title}: ${a.items.slice(0, 9).map((i) => i.title.slice(0, 140)).join("، ")}`;
  if (a.kind === "poem") return `[poem] ${a.title}`;
  if (a.kind === "plan") return `[plan] ${a.title}: ${a.parts.map((p) => `${p.title} (${p.items.map((i) => i.title).join("، ")})`).join(" · ")}`;
  return a.text;
}

/**
 * Jooya live (Ava, Dec 14): a real conversation. Each turn goes to the agent with the whole thread, so the person can
 * change topic, answer a follow-up form, speak or send a photo at any step. Only what helps is shown: what was
 * understood, the results, and next questions — not which service answered.
 */
export function LiveThread({ initial, area, prefs, onChange, lead, script }: { initial: Turn[]; area: AreaInfo; prefs: Prefs; onChange: (turns: Turn[]) => void; lead?: React.ReactNode; script?: PlayStep[] }) {
  const [turns, setTurns] = useState<Turn[]>(initial);
  // warm the loading loop so the J is already moving the first time Jooya searches
  useEffect(() => { fetch("/jooya/loading.mp4").catch(() => {}); }, []);
  const [ghost, setGhost] = useState<string | null>(null);
  // Played scenario (presentation): type, fill the form, show the answer, like a screen recording; then again.
  useEffect(() => {
    if (!script) return;
    let dead = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await sleep(900);
      while (!dead) {
        setTurns([]);
        for (const st of script) {
          if (dead) return;
          if (st.preset) {
            setTurns((ts) => ts.map((t, i) => (i === ts.length - 1 ? { ...t, filled: st.preset } : t)));
            await sleep(1600);
          } else {
            for (let c = 1; c <= st.say.length && !dead; c++) { setGhost(st.say.slice(0, c)); await sleep(38); }
            await sleep(600); setGhost(null);
          }
          setTurns((ts) => [...ts, { user: { text: st.say } }]);
          await sleep(st.think ?? 2200);
          setTurns((ts) => ts.map((t, i) => (i === ts.length - 1 ? { ...t, answer: st.answer } : t)));
          await sleep(st.read ?? 4500);
        }
        await sleep(5000);
      }
    })();
    return () => { dead = true; };
  }, [script]);
  // Keep the conversation (history) whenever an answer lands or a purchase starts.
  const settledSig = turns.map((t) => (t.answer || t.buy ? 1 : 0)).join("");
  useEffect(() => { onChange(turns); }, [settledSig]); // eslint-disable-line react-hooks/exhaustive-deps
  const busy = turns.some((t) => t.answer === undefined && !t.buy);
  const asked = useRef(new Set<number>());

  useEffect(() => {
    const i = turns.findIndex((t) => t.answer === undefined && !t.buy);
    if (script || i < 0 || asked.current.has(i)) return;
    asked.current.add(i);
    const messages = turns.slice(0, i + 1).flatMap((t, k) => [
      { role: "user" as const, text: t.user.text || "این را پیدا کن", ...(k === i && t.user.image ? { image: t.user.image } : {}) },
      ...(k < i ? [{ role: "assistant" as const, text: t.buy ? `[buy] پیشنهاد خرید ${t.buy.item.title}` : asText(t.answer) || "…" }] : []),
    ]);
    fetch("/api/jooya/live", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages, area, prefs }), signal: AbortSignal.timeout(30000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((a: Answer) => setTurns((ts) => ts.map((t, k) => (k === i ? { ...t, answer: a } : t))))
      .catch(() => setTurns((ts) => ts.map((t, k) => (k === i ? { ...t, answer: "error" } : t))));
  }, [turns, area, prefs, script]);

  const say = (m: Outgoing) => { if (!busy) setTurns((t) => [...t, { user: m }]); };
  const pick = (item: Item, pool: Item[], size?: string) => { if (!busy) setTurns((t) => [...t, { user: { text: `این را می‌خواهم: ${item.title}` }, buy: { item, pool, size } }]); };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <FollowScroll dep={turns.map((t) => (t.answer ? 1 : 0)).join("")} className="px-4 md:px-8">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-4 pb-6 pt-2">
          {turns.length === 0 && <span className="flex min-h-[50dvh] flex-col items-center justify-center gap-2 text-center"><b className="font-display text-[34px] leading-tight md:text-[44px]">امروز دنبال چی هستی؟</b><span className="text-[14px] text-[#665c52]">به زبان خودت بگو</span></span>}
          {turns.map((t, i) => (t.buy
            ? <div key={i} className="flex flex-col gap-4"><UserBubble>{t.user.text}</UserBubble><BuyFlow first={t.buy.item} pool={t.buy.pool} size={t.buy.size} area={area} /></div>
            : <TurnView key={i} turn={t} latest={i === turns.length - 1} onSay={say} onPick={pick} />))}
        </div>
      </FollowScroll>
      {/* the composer dock: the thread fades out softly above it instead of a hard edge (Ava, Dec 17) */}
      <div className="relative mx-auto w-full max-w-[820px] shrink-0 px-3 pb-3 md:px-8 before:pointer-events-none before:absolute before:inset-x-0 before:-top-5 before:h-5 before:bg-gradient-to-t before:from-[#f3ede3] before:to-transparent"><JooyaComposer onSend={say} busy={busy || !!script} placeholder={turns.length ? "سؤال بعدی، یا هر چیز دیگری…" : "هر چی لازم داری بپرس…"} lead={lead} ghost={ghost} /></div>
    </div>
  );
}

function TurnView({ turn, latest, onSay, onPick }: { turn: Turn; latest: boolean; onSay: (m: Outgoing) => void; onPick: (item: Item, pool: Item[], size?: string) => void }) {
  const a = turn.answer && turn.answer !== "error" ? turn.answer : null;
  return (
    <>
      <UserBubble className="flex flex-col gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- the person's own photo */}
        {turn.user.image && <img src={turn.user.image} alt="عکس شما" className="max-h-48 w-fit rounded-2xl object-cover" />}
        {turn.user.text && <span>{turn.user.text}</span>}
      </UserBubble>
      {turn.answer === undefined && <Seeking />}
      {turn.answer === "error" && <BotBubble>الان جواب نگرفتم. دوباره بپرسید یا کمی بعد امتحان کنید.</BotBubble>}
      {a && a.chips.length > 0 && <span className="flex flex-wrap gap-1.5">{a.chips.map((c) => <span key={c} className="demo-pop rounded-full bg-lime px-2.5 py-1 text-[12px] font-semibold">{c}</span>)}</span>}
      {a?.kind === "message" && <BotBubble>{a.text}</BotBubble>}
      {a?.kind === "form" && <FormCard key={turn.filled ? "filled" : "open"} a={a} active={latest} preset={turn.filled} onSubmit={(t) => onSay({ text: t })} />}
      {a?.kind === "poem" && (
        <BotBubble className="w-full max-w-[640px]">
          <b className="mb-2 flex items-center gap-2"><BookOpenIcon className="size-4" />{a.title}</b>
          <div className="rounded-[10px] bg-[#1a1714] p-4 text-center leading-[2.2] text-[#f7f2ea]">{a.couplets.map((c) => <p key={c} className="mb-2 last:mb-0">{c}</p>)}</div>
          <a href={a.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[13px] underline-offset-4 hover:underline">خواندن کامل و معنی<ArrowUpLeftIcon className="size-4" /></a>
        </BotBubble>
      )}
      {a?.kind === "listing" && <ListingCard a={a} />}
      {a?.kind === "bundle" && <BundleView a={a} onSay={(t) => onSay({ text: t })} />}
      {a?.kind === "plan" && <PlanView a={a} onPick={(it, pool) => onPick(it, pool)} />}
      {a?.kind === "results" && <Results a={a} onPick={(it) => onPick(it, a.items, a.chips.find((c) => c.startsWith("سایز")))} />}
      {a && latest && (a.kind === "listing" || a.kind === "bundle" || a.kind === "plan" || a.kind === "poem" || (a.kind === "results" && a.items.length > 0)) && <Feedback about={`${turn.user.text ?? ""} → ${a.kind}`} />}
      {a && "next" in a && a.next.length > 0 && latest && (
        <span className="flex flex-wrap gap-1.5">{a.next.map((n) => <button key={n} type="button" onClick={() => onSay({ text: n })} className="rounded-full border border-[#1a1714]/15 bg-[#fbf8f3] px-3 py-1.5 text-[13px] hover:bg-white">{n}</button>)}</span>
      )}
    </>
  );
}

/** At the end of an answer: was this useful? A thumb, and an optional note either way (Ava, Dec 17). */
function Feedback({ about }: { about: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const send = (v: "up" | "down", n: string) => {
    fetch("/api/jooya/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ vote: v, note: n.slice(0, 600), about: about.slice(0, 300) }) }).catch(() => {});
  };
  if (sent) return <span className="demo-rise text-[13px] text-[#665c52]">ممنون؛ نظرتان ثبت شد.</span>;
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-2 rounded-[18px] bg-[#fbf8f3] p-3 ring-1 ring-[#1a1714]/[0.08]">
      <span className="flex items-center gap-2 text-[13px]">
        <span className="me-auto text-[#665c52]">این جواب به کارتان آمد؟</span>
        {(["up", "down"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={vote === v} aria-label={v === "up" ? "بله، به کارم آمد" : "نه، به کارم نیامد"} onClick={() => { setVote(v); send(v, ""); }}
            className={cn("flex size-9 items-center justify-center rounded-full", vote === v ? "bg-[#1a1714] text-lime" : "hover:bg-[#1a1714]/[0.07]")}>
            <ThumbsUpIcon className={cn("size-[18px]", v === "down" && "rotate-180")} />
          </button>
        ))}
      </span>
      {vote && (
        <form className="demo-rise flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); if (note.trim()) send(vote, note.trim()); setSent(true); }}>
          <label className="flex flex-col gap-1 text-[12px] text-[#665c52]">{vote === "down" ? "چه چیزی درست نبود؟ (اختیاری)" : "اگر دوست دارید بیشتر بگویید (اختیاری)"}
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="resize-none rounded-[10px] bg-white px-3 py-2 text-[14px] text-[#1a1714] outline-none ring-1 ring-[#1a1714]/15 focus:ring-[#1a1714]/40" />
          </label>
          <button type="submit" className="self-end rounded-full bg-[#1a1714] px-4 py-2 text-[13px] font-bold text-[#f7f2ea]">ثبت</button>
        </form>
      )}
    </div>
  );
}

const SHOPS = /دیجی‌کالا|دیجیکالا|ترب/;
export function Results({ a, onPick }: { a: Extract<Answer, { kind: "results" }>; onPick: (it: Item) => void }) {
  const [active, setActive] = useState<number | undefined>();
  const mapped = a.items.map((x, i) => ({ x, i })).filter(({ x }) => x.lat && x.lng);
  return (
    <div className="flex flex-col gap-3">
      <BotBubble>{a.title}{a.items.length ? ":" : ". می‌توانید دقیق‌تر یا با کلمه‌های دیگر بپرسید."}</BotBubble>
      {a.range && (
        <ActionCard>
          <span className="mb-1 flex items-center gap-2 px-1 text-[13px] text-[#665c52]"><TagIcon className="size-4" />قیمت پیشنهادی، از {fa(a.range.n)} آگهی مشابه</span>
          <b className="block px-1 text-[22px]">{million(a.range.low)} تا {million(a.range.high)} تومان</b>
          <span className="block px-1 text-[14px]">برای فروش سریع‌تر حدود <b>{million(a.range.mid)}</b> بگذارید. این تخمین است؛ آگهی را خودتان در دیوار ثبت می‌کنید.</span>
        </ActionCard>
      )}
      {a.map && (mapped.length > 0 || (a.map.line?.length ?? 0) > 1) && (
        <PinMap className="h-[260px] w-full sm:h-[320px]" me={a.map.me} line={a.map.line}
          points={a.map.points.map((p) => ({ lat: p.lat, lng: p.lng, label: p.label }))}
          active={active === undefined ? undefined : a.map.points.findIndex((p) => p.label === a.items[active]?.title)}
          onPick={(k) => setActive(a.items.findIndex((x) => x.title === a.map!.points[k]?.label))} />
      )}
      {a.items.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {a.items.map((it, i) => (
            <li key={`${it.url}-${i}`} className="demo-rise" style={{ animationDelay: `${i * 50}ms` }} onMouseEnter={() => setActive(i)}>
              <Card buy={!!it.price && SHOPS.test(it.source)} href={it.url} onBuy={() => onPick(it)} className={cn("group relative flex h-full w-full gap-3 rounded-[22px] bg-[#fbf8f3] p-3 text-start shadow-sm hover:ring-1 hover:ring-[#1a1714]/20", active === i && "ring-2 ring-[#1a1714]")}>
                {/* eslint-disable-next-line @next/next/no-img-element -- image from the service */}
                {it.image ? <img src={it.image} alt="" className="size-20 shrink-0 rounded-[10px] bg-white object-contain" /> : null}
                <span className="flex min-w-0 flex-1 flex-col gap-1 pe-10">
                  <b className="line-clamp-2 text-[14px] leading-6">{it.title}</b>
                  {it.sub && <span className="line-clamp-2 text-[12px] text-[#665c52]">{it.sub}</span>}
                  {(it.rating || it.meta?.length) ? <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-[#665c52]">{it.rating ? <span className="flex items-center gap-0.5"><StarIcon className="size-3 fill-current" />{fa(it.rating)}</span> : null}{it.meta?.map((m) => <span key={m}>{m}</span>)}</span> : null}
                  {it.price ? <b className="mt-auto pt-1 text-[15px]">{fa(it.price)} تومان {it.priceNote && <span className="text-[11px] font-normal text-[#665c52]">{it.priceNote}</span>}</b> : null}
                  <Why it={it} />
                  <span className="text-[11px] text-[#8a7d6d]">{it.source}</span>
                </span>
                <span aria-hidden className="absolute end-3 top-3 flex size-9 items-center justify-center rounded-full bg-[#1a1714]/[0.06] transition group-hover:bg-lime">{it.price && SHOPS.test(it.source) ? <ShoppingCartIcon className="size-[18px]" /> : <ArrowUpLeftIcon className="size-[18px]" />}</span>
                <span className="sr-only">{it.price && SHOPS.test(it.source) ? "خرید با جویا" : `باز کردن در ${it.source}`}</span>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** «چرا این؟»: a few words from the data itself (cheapest, best rated, in budget, nearer). */
function Why({ it }: { it: Item }) {
  if (!it.why?.length) return null;
  return <span className="flex flex-wrap gap-1">{it.why.map((w) => <span key={w} className="flex items-center gap-1 rounded-full bg-lime/60 px-2 py-0.5 text-[11px] font-semibold text-[#1a1714]"><CheckIcon className="size-3" strokeWidth={3} />{w}</span>)}</span>;
}

const PART_ICON = { gift: GiftIcon, food: UtensilsIcon, after: CoffeeIcon, route: MapIcon, stay: BedDoubleIcon, see: TicketIcon, day: CalendarIcon, budget: TagIcon, sell: RecycleIcon, buy: ShoppingBagIcon };
/** A plan for several needs at once (Ava, Dec 16): one short part per need, all on one map. */
function PlanView({ a, onPick }: { a: PlanAnswer; onPick: (it: Item, pool: Item[]) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {a.notice && (
        // a service is down (Ava, Dec 17): say so plainly, say what still works, keep going with the rest
        <div role="status" className="demo-rise flex gap-3 rounded-[18px] bg-[#fff4d6] p-3.5 text-[14px] leading-7 text-[#5b4300] ring-1 ring-[#e9c46a]/60"><PlugZapIcon className="mt-1 size-5 shrink-0" /><span>{a.notice}</span></div>
      )}
      <BotBubble><b className="flex items-center gap-2">{a.parts.some((p) => p.key === "gift") ? <CakeIcon className="size-4" /> : (() => { const H = PART_ICON[a.parts[0]?.key ?? "route"]; return <H className="size-4" />; })()}{a.title}</b><span className="text-[13px] leading-7 text-[#665c52]">{a.intro ?? "هر بخش را جدا عوض کنید؛ رزرو و خرید فقط با تأیید خودتان."}</span></BotBubble>
      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {a.parts.map((p, k) => {
          const I = PART_ICON[p.key];
          return (
            <li key={`${p.key}-${k}`} className={cn("demo-rise flex flex-col gap-2 rounded-[22px] bg-[#fbf8f3] p-3 ring-1 ring-[#1a1714]", (p.key === "budget" || (a.parts.length < 3 && k === a.parts.length - 1 && a.parts.length % 3 !== 0)) && "lg:col-span-full", p.key === "budget" && "jy-tint ring-[#1a1714]/15")} style={{ animationDelay: `${k * 120}ms` }}>
              <span className="flex items-center gap-2"><span className="flex size-8 items-center justify-center rounded-full bg-[#1a1714] text-lime"><I className="size-4" /></span><b className="text-[14px]">{p.title}</b></span>
              {p.note && <span className={cn("leading-6 text-[#665c52]", p.key === "budget" ? "text-[13px]" : "text-[12px]")}>{p.note}</span>}
              {p.items.length === 0 && p.key !== "budget" && <span className="rounded-[10px] bg-[#1a1714]/[0.05] p-3 text-[13px] text-[#665c52]">الان چیزی پیدا نکردم. با کلمه‌ی دیگری بپرسید.</span>}
              <ul className="flex flex-col gap-2">
                {p.items.map((it, i) => {
                  const buy = (p.key === "gift" || p.key === "buy") && !!it.price && SHOPS.test(it.source);
                  return (
                    <li key={`${it.url}-${i}`}>
                      <Card buy={buy} href={it.url} onBuy={() => onPick(it, p.items)} className="flex w-full gap-2.5 rounded-[10px] bg-white/70 p-2 text-start hover:ring-1 hover:ring-[#1a1714]/20">
                        {/* eslint-disable-next-line @next/next/no-img-element -- image from the service */}
                        {it.image ? <img src={it.image} alt="" className="size-14 shrink-0 rounded-[4px] bg-white object-contain" /> : null}
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <b className="line-clamp-2 text-[13px] leading-6">{it.title}</b>
                          {it.price ? <span className="text-[13px] font-bold">{fa(it.price)} تومان{it.priceNote && <span className="font-normal text-[#665c52]"> · {it.priceNote}</span>}</span> : it.sub ? <span className="line-clamp-1 text-[11px] text-[#665c52]">{it.sub}</span> : null}
                          <Why it={it} />
                          <span className="text-[11px] text-[#8a7d6d]">{it.source}</span>
                        </span>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
      {a.map && <PinMap className="h-[240px] w-full sm:h-[300px]" me={a.map.me} points={a.map.points} />}
    </div>
  );
}

const ROW_ICON = { phone: SmartphoneIcon, case: ShieldCheckIcon, glass: ScreenGlassIcon, buds: HeadphonesIcon };
/** One budget, several things (Dec 17): one row per item with its source label, then total and what is left. */
function SourceTag({ t }: { t: string }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", t === "زنده" ? "bg-lime/70" : t === "تخمین" ? "bg-[#e9d7a6]" : "bg-[#1a1714]/[0.08]")}>{t}</span>;
}
function BundleView({ a, onSay }: { a: Extract<Answer, { kind: "bundle" }>; onSay: (t: string) => void }) {
  const short = a.left < 0;
  return (
    <ActionCard className="flex w-full max-w-[680px] flex-col gap-3">
      <b className="flex items-center gap-2 text-[15px]"><ShoppingBagIcon className="size-4" />{a.title}</b>
      {a.note && <span className="text-[13px] leading-7 text-[#665c52]">{a.note}</span>}
      <ul className="flex flex-col divide-y divide-[#1a1714]/[0.08] rounded-[14px] bg-white/70 ring-1 ring-[#1a1714]/[0.08]">
        {a.rows.map((r) => { const I = ROW_ICON[r.key]; return (
          <li key={r.key} className="flex flex-wrap items-center gap-3 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f3ede3]"><I className="size-[18px]" /></span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[12px] text-[#665c52]">{r.label}</span>
              <b className="line-clamp-2 text-[13px] leading-6">{r.item ? r.item.title : "حذف شد"}</b>
              {r.item && <span className="flex flex-wrap items-center gap-1.5 text-[12px]"><b>{fa(r.item.price ?? 0)} تومان</b><span className="text-[#8a7d6d]">{r.item.source}</span><SourceTag t={r.tag} /></span>}
            </span>
            {r.item?.url && <a href={r.item.url} target="_blank" rel="noreferrer" className="ms-auto flex shrink-0 items-center gap-1 rounded-full bg-[#1a1714] px-3.5 py-2 text-[12px] font-bold text-[#f7f2ea]">رفتن به فروشگاه<ArrowUpLeftIcon className="size-3.5" /></a>}
          </li>
        ); })}
        {a.sale && (
          <li className="flex flex-wrap items-center gap-3 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f3ede3]"><RecycleIcon className="size-[18px]" /></span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[12px] text-[#665c52]">فروش گوشی قبلی</span>
              <b className="text-[13px] leading-6">{a.sale.title}</b>
              <span className="flex flex-wrap items-center gap-1.5 text-[12px]"><b>حدود {fa(a.sale.price)} تومان</b><span className="text-[#8a7d6d]">دیوار</span><SourceTag t={a.sale.tag} /></span>
            </span>
            <button type="button" onClick={() => onSay("متن آگهی گوشی قبلیم رو بنویس")} className="ms-auto shrink-0 rounded-full bg-[#1a1714]/[0.07] px-3.5 py-2 text-[12px] font-bold hover:bg-[#1a1714]/[0.12]">ثبت آگهی</button>
          </li>
        )}
      </ul>
      <div className={cn("flex flex-col gap-1 rounded-[14px] p-3 text-[13px]", short ? "bg-[#fff4d6] ring-1 ring-[#e9c46a]/60" : "jy-tint bg-[#fbf8f3] ring-1 ring-[#1a1714]/[0.08]")}>
        <span className="flex justify-between"><span>جمع کل</span><b>{fa(a.total)} تومان</b></span>
        <span className="flex justify-between"><span>بودجه{a.includesSale ? " (با فروش گوشی قبلی)" : ""}</span><span>{fa(a.budget)} تومان</span></span>
        <span className="flex justify-between font-bold"><span>{short ? "کسری" : "باقی‌مانده"}</span><span>{fa(Math.abs(a.left))} تومان</span></span>
        {a.reason && <span className="mt-1 leading-6 text-[#665c52]">{a.reason}</span>}
      </div>
      {a.rows.filter((r) => r.item?.url).length > 1 && (
        // one tap opens every shop page; each item still goes into that shop's own cart by the person (Dec 17)
        <button type="button" onClick={() => a.rows.forEach((r) => r.item?.url && window.open(r.item.url, "_blank", "noopener"))} className="flex w-fit items-center gap-2 self-end rounded-full bg-[#1a1714] px-4 py-2.5 text-[13px] font-bold text-[#f7f2ea]">
          باز کردن همه در فروشگاه‌ها<ArrowUpLeftIcon className="size-4" />
        </button>
      )}
      <span className="text-[12px] leading-6 text-[#8a7d6d]">هر کالا در تب خودش باز می‌شود و افزودن به سبد را در سایت فروشگاه خودتان می‌زنید؛ اگر مرورگر پرسید، اجازه‌ی باز شدن چند پنجره را بدهید. خرید و ثبت آگهی فقط با تأیید خودتان انجام می‌شود.</span>
    </ActionCard>
  );
}

export function ListingCard({ a }: { a: Extract<Answer, { kind: "listing" }> }) {
  const [title, setTitle] = useState(a.adTitle);
  const [text, setText] = useState(a.adText);
  const [copied, setCopied] = useState<"title" | "text" | null>(null);
  const copy = async (what: "title" | "text") => { try { await navigator.clipboard.writeText(what === "title" ? title : text); setCopied(what); setTimeout(() => setCopied(null), 2000); } catch {} };
  return (
    <ActionCard title={a.title}>
      {/* each field keeps its copy button close (8px), at the row's left end; the next field starts further away (16px) */}
      <div className="mt-2 flex flex-col gap-2 px-1">
        <label className="flex flex-col gap-1 text-[12px] text-[#665c52]">عنوان آگهی
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-[10px] bg-white px-3 py-2 text-[14px] text-[#1a1714] outline-none ring-1 ring-[#1a1714]/15" />
        </label>
        <CopyBtn what="title" copied={copied} onCopy={copy} />
      </div>
      <div className="mt-4 flex flex-col gap-2 px-1">
        <label className="flex flex-col gap-1 text-[12px] text-[#665c52]">توضیحات
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className="resize-y rounded-[10px] bg-white px-3 py-2 text-[14px] leading-7 text-[#1a1714] outline-none ring-1 ring-[#1a1714]/15" />
        </label>
        <CopyBtn what="text" copied={copied} onCopy={copy} />
      </div>
      {a.price ? <span className="mt-2 block text-[13px]">قیمت پیشنهادی: <b>{million(a.price)} تومان</b></span> : null}
      <ol className="mt-3 flex flex-col gap-1.5 rounded-[8px] bg-[#1a1714]/[0.04] p-3 text-[12px] leading-6 text-[#4a423a]">
        <b className="text-[13px] text-[#1a1714]">ثبت در دیوار، در ۴ قدم</b>
        {["«ثبت آگهی در دیوار» را بزنید و دسته را انتخاب کنید.", "عنوان را کپی کنید و در خانه‌ی «عنوان آگهی» بچسبانید.", "توضیحات را کپی کنید و در «توضیحات» بچسبانید.", "عکس‌ها و قیمت را بگذارید و با شماره‌ی خودتان ثبت کنید."].map((t, i) => <li key={t} className="flex gap-2"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#1a1714] text-[11px] text-[#f7f2ea]">{fa(i + 1)}</span>{t}</li>)}
      </ol>
      <a href={a.postUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#1a1714] px-4 py-2 text-[13px] font-bold text-[#f7f2ea]">ثبت آگهی در دیوار<ArrowUpLeftIcon className="size-4" /></a>
      <span className="mt-2 block px-1 text-[11px] text-[#8a7d6d]">دیوار اجازه‌ی پر کردن خودکار فرم را نمی‌دهد؛ برای همین متن‌ها را آماده می‌کنیم که فقط بچسبانید.</span>
    </ActionCard>
  );
}

function CopyBtn({ what, copied, onCopy }: { what: "title" | "text"; copied: "title" | "text" | null; onCopy: (w: "title" | "text") => void }) {
  return (
    <button type="button" onClick={() => onCopy(what)} className="flex w-fit items-center gap-1.5 self-end rounded-full bg-[#1a1714]/[0.07] px-3 py-1.5 text-[12px] font-bold hover:bg-[#1a1714]/10">
      {copied === what ? <><CheckIcon className="size-3.5" />کپی شد</> : <><CopyIcon className="size-3.5" />{what === "title" ? "کپی عنوان" : "کپی توضیحات"}</>}
    </button>
  );
}

function Card({ buy, href, onBuy, className, children }: { buy: boolean; href?: string; onBuy: () => void; className: string; children: React.ReactNode }) {
  return buy ? <button type="button" onClick={onBuy} className={className}>{children}</button> : <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>;
}

/**
 * A follow-up the person fills in (Ava, Dec 17, UI review): one full-width action card; each question is its own band
 * with a divider; brand lists with groups get an «ایرانی / خارجی» switch at the end of their header instead of
 * stacked rows; «other» turns into a text box in place; numbers can be typed or stepped; optional fields say so.
 */
export function FormCard({ a, active, onSubmit, preset }: { a: Extract<Answer, { kind: "form" }>; active: boolean; onSubmit: (text: string) => void; preset?: Record<string, string> }) {
  const [v, setV] = useState<Record<string, string>>(preset ?? {});
  const [other, setOther] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState<Record<string, number>>(() => Object.fromEntries(a.fields.map((f) => [f.key, f.type === "choice" ? Math.max(0, f.groups.findIndex((g) => g.options.includes(preset?.[f.key] ?? ""))) : 0])));
  const [done, setDone] = useState(!!preset);
  const ready = a.fields.every((f) => (f.type === "text" && f.optional) || (v[f.key] ?? "").trim());
  const submit = () => {
    const say: Record<string, (x: string) => string> = { brand: (x) => `برند: ${x}`, age: (x) => `${x} سال کار کرده`, size: (x) => `سایز ${x}`, budget: (x) => `بودجه ${x}`, people: (x) => `${x} نفر`, for: (x) => `برای ${x}`, after: (x) => `بعدش ${x}` };
    const parts = a.fields.map((f) => (v[f.key]?.trim() ? (say[f.key] ?? ((x: string) => x))(v[f.key].trim()) : "")).filter(Boolean);
    setDone(true); onSubmit(parts.join(" · "));
  };
  const lock = done || !active;
  const set = (k: string, x: string) => setV((o) => ({ ...o, [k]: x }));
  const chip = (on: boolean) => cn("rounded-full px-3.5 py-1.5 text-[13px] transition", on ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06] hover:bg-[#1a1714]/10");
  return (
    <ActionCard title={a.title}>
      <div className="mt-2 flex flex-col divide-y divide-[#1a1714]/[0.08] border-y border-[#1a1714]/[0.08]">
        {a.fields.map((f: FormField) => {
          const tabs = f.type === "choice" && f.groups.length > 1 && f.groups.every((g) => g.title);
          const opts = f.type === "choice" ? (tabs ? f.groups[tab[f.key] ?? 0].options : f.groups.flatMap((g) => g.options)) : [];
          return (
            <fieldset key={f.key} disabled={lock} className="flex flex-col gap-2.5 px-1 py-3.5">
              <legend className="sr-only">{f.label}</legend>
              <span className="flex items-center justify-between gap-3">
                <span aria-hidden className="text-[13px] font-bold">{f.label.replace(/\s*\(اختیاری\).*$/, "")}</span>
                {f.type === "text" && f.optional && <span className="rounded-full bg-[#1a1714]/[0.06] px-2 py-0.5 text-[11px] text-[#665c52]">اختیاری</span>}
                {tabs && f.type === "choice" && (
                  <span role="tablist" className="flex rounded-full bg-[#1a1714]/[0.06] p-0.5 text-[12px]">
                    {f.groups.map((g, i) => <button key={g.title} type="button" role="tab" aria-selected={(tab[f.key] ?? 0) === i} onClick={() => setTab((t) => ({ ...t, [f.key]: i }))} className={cn("rounded-full px-3 py-1", (tab[f.key] ?? 0) === i ? "bg-[#fbf8f3] font-bold shadow-sm" : "text-[#665c52]")}>{g.title}</button>)}
                  </span>
                )}
              </span>
              {f.type === "choice" && (
                <span className="flex flex-wrap items-center gap-2">
                  {opts.map((o) => <button key={o} type="button" onClick={() => { setOther((x) => ({ ...x, [f.key]: false })); set(f.key, o); }} className={chip(v[f.key] === o && !other[f.key])}>{o}</button>)}
                  {f.other && (other[f.key]
                    ? <input autoFocus value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.key === "brand" ? "اسم برند را بنویسید" : "بنویسید"} className="min-w-[160px] flex-1 rounded-full bg-white px-3.5 py-1.5 text-[13px] outline-none ring-1 ring-[#1a1714]/25 focus:ring-[#1a1714]" />
                    : <button type="button" onClick={() => { setOther((x) => ({ ...x, [f.key]: true })); set(f.key, ""); }} className="rounded-full border border-dashed border-[#1a1714]/30 px-3.5 py-1.5 text-[13px] text-[#665c52] hover:border-[#1a1714]/60">{f.key === "brand" ? "+ برند دیگر" : "+ چیز دیگر"}</button>)}
                </span>
              )}
              {f.type === "number" && (
                <span className="flex items-center gap-3">
                  <span className="flex items-center gap-0.5 rounded-full bg-white p-1 ring-1 ring-[#1a1714]/15">
                    <button type="button" onClick={() => set(f.key, String(Math.max(f.min, Number(toEn(v[f.key] || "0")) - 1)))} className="flex size-8 items-center justify-center rounded-full text-[18px] hover:bg-[#1a1714]/[0.07]" aria-label="کمتر">−</button>
                    <input inputMode="numeric" value={v[f.key] ? Number(toEn(v[f.key])).toLocaleString("fa-IR") : ""} onChange={(e) => set(f.key, toEn(e.target.value).replace(/\D/g, "").slice(0, 2))} placeholder="بنویسید" className="w-16 bg-transparent py-1.5 text-center text-[15px] outline-none placeholder:text-[12px]" aria-label={f.label} />
                    <button type="button" onClick={() => set(f.key, String(Math.min(f.max, Number(toEn(v[f.key] || "0")) + 1)))} className="flex size-8 items-center justify-center rounded-full text-[18px] hover:bg-[#1a1714]/[0.07]" aria-label="بیشتر">+</button>
                  </span>
                  {f.unit && <span className="text-[13px] text-[#665c52]">{f.unit}</span>}
                </span>
              )}
              {f.type === "text" && <input value={v[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.label.match(/مثلاً.*$/)?.[0] ?? ""} className="rounded-[10px] bg-white px-3 py-2 text-[14px] outline-none ring-1 ring-[#1a1714]/15 focus:ring-[#1a1714]" aria-label={f.label} />}
            </fieldset>
          );
        })}
      </div>
      <span className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <span className="text-[12px] text-[#8a7d6d]">{lock ? "ثبت شد" : "یا جواب را در کادر پایین بنویسید یا بگویید."}</span>
        {!lock && <button type="button" disabled={!ready} onClick={submit} className="rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea] disabled:opacity-35">{a.cta}</button>}
      </span>
    </ActionCard>
  );
}
const toEn = (x: string) => x.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

/**
 * Waiting (Ava, Dec 14): a small lens glides back and forth over everyday things — food, places, shopping, stays,
 * tickets. Says «searching across your everyday needs» without words about machinery.
 */
const LINES = ["دارم می‌گردم", "دارم مقایسه می‌کنم", "تقریباً آماده است"];
function Seeking() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => Math.min(x + 1, LINES.length - 1)), 2600); return () => clearInterval(t); }, []);
  return (
    <div role="status" aria-label="در حال جستجو" className="demo-rise flex w-fit items-center gap-4 rounded-[22px] rounded-es-md bg-[#fbf8f3] px-4 py-3 shadow-[0_1px_0_rgba(26,23,20,.06)]">
      {/* the brand's loading loop: the dot inside the J (Ava, Dec 17) */}
      <video src="/jooya/loading.mp4" poster="/jooya/loading-poster.png" preload="auto" autoPlay loop muted playsInline aria-hidden className="size-10 shrink-0 rounded-[12px] bg-[#2a1e16] bg-[url(/jooya/loading-poster.png)] bg-cover object-cover" />
      <span key={i} className="demo-rise text-[14px] text-[#665c52]">{LINES[i]}…</span>
    </div>
  );
}
