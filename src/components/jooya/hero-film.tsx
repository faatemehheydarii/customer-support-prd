"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, CheckIcon, GiftIcon, MapPinIcon, RecycleIcon, SearchIcon, StarIcon, UtensilsIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";

/**
 * Hero film (Ava, Dec 17): a short product motion piece around one phone — Jooya travels with a person, so the device
 * is a phone. The person asks inside the phone; Jooya asks one short question; services light up around the phone;
 * results break out of the screen as cards, settle, and the best ones are picked with reasons; everything returns to
 * the phone and the brand. Two real jobs alternate (a birthday plan, a fridge sale), both things the live app does
 * today. Sample data; no booking or payment is shown. Phones get the same story inside the screen only; reduced
 * motion gets the finished frame.
 */
type Group = { service: string; icon: typeof GiftIcon; at: { x: number; y: number }; cards: { t: string; m: string; p?: string }[]; win: number; why: string[] };
type Film = { ask: string; clarify: string[]; chosen: string[]; working: string; groups: Group[]; done: { title: string; lines: string[] } };
const FILMS: Film[] = [
  {
    ask: "تولد سارا پنج‌شنبه‌ست؛ یه کادو تا ۲ میلیون و یه شام دنج نزدیک ونک",
    clarify: ["عطر", "کتاب", "گجت", "۴ نفر", "ایتالیایی", "ایرانی"], chosen: ["عطر", "۴ نفر", "ایتالیایی"],
    working: "کادو از دیجی‌کالا و ترب، شام از بلد",
    groups: [
      { service: "دیجی‌کالا · ترب", icon: GiftIcon, at: { x: 6, y: 64 }, win: 1, why: ["در بودجه", "ارزان‌ترین"], cards: [{ t: "عطر زنانه، ۱۰۰ میل", m: "دیجی‌کالا", p: "۲٬۴۰۰٬۰۰۰" }, { t: "ادوپرفیوم گل‌ها", m: "ترب", p: "۱٬۶۵۰٬۰۰۰" }, { t: "ست هدیه‌ی عطر", m: "دیجی‌کالا", p: "۱٬۹۸۰٬۰۰۰" }] },
      { service: "بلد", icon: UtensilsIcon, at: { x: 404, y: 300 }, win: 0, why: ["نزدیک‌تر", "امتیاز ۴٫۶"], cards: [{ t: "رستوران ایتالیایی ونک", m: "۸۰۰ متر · ۴٫۶ ★" }, { t: "پاستاخانه‌ی کوچک", m: "۱٫۹ کیلومتر · ۴٫۴ ★" }] },
    ],
    done: { title: "برنامه‌ی پنج‌شنبه", lines: ["کادو: ادوپرفیوم گل‌ها", "شام: رستوران ایتالیایی ونک", "بعدش: کافه‌ی نزدیک"] },
  },
  {
    ask: "یخچالم کهنه شده، می‌خوام بفروشمش",
    clarify: ["ال‌جی", "سامسونگ", "اسنوا", "۸ سال", "ساید بای ساید"], chosen: ["ال‌جی", "۸ سال"],
    working: "آگهی‌های مشابه از دیوار",
    groups: [
      { service: "دیوار", icon: RecycleIcon, at: { x: 6, y: 64 }, win: 1, why: ["مدل و سال مشابه"], cards: [{ t: "یخچال ال‌جی، ۱۰ سال", m: "شهرک غرب", p: "۱۸٬۰۰۰٬۰۰۰" }, { t: "یخچال ال‌جی، ۷ سال", m: "سعادت‌آباد", p: "۲۲٬۵۰۰٬۰۰۰" }, { t: "یخچال ال‌جی، ۹ سال", m: "پونک", p: "۲۰٬۰۰۰٬۰۰۰" }] },
      { service: "قیمت پیشنهادی", icon: SearchIcon, at: { x: 404, y: 316 }, win: 0, why: ["از ۲۴ آگهی"], cards: [{ t: "۱۹ تا ۲۲ میلیون", m: "برای فروش سریع: ۲۰ میلیون" }] },
    ],
    done: { title: "آگهی آماده است", lines: ["عنوان و توضیحات نوشته شد", "قیمت: ۲۰ میلیون، قابل مذاکره", "ثبت در دیوار با شماره‌ی خودتان"] },
  },
];
const STEPS = [5200, 3600, 2800, 3600, 4600, 3400]; // ask, clarify, connect, gather, decide, brand
const PHONE = { x: 145, y: 30, w: 270, h: 548 };

export function HeroFilm() {
  const [f, setF] = useState(0);
  const [s, setS] = useState(0);
  const [chars, setChars] = useState(0);
  const [still, setStill] = useState(false);
  const [seen, setSeen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const film = FILMS[f];

  useEffect(() => {
    const t = setTimeout(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); setS(4); setChars(999); } }, 0);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.15 });
    if (root.current) io.observe(root.current);
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (still || !seen) return;
    const t = setTimeout(() => {
      if (s === STEPS.length - 1) { setS(0); setChars(0); setF((x) => (x + 1) % FILMS.length); } else setS(s + 1);
    }, STEPS[s]);
    return () => clearTimeout(t);
  }, [s, still, seen]);
  useEffect(() => {
    if (still || s !== 0 || !seen) return;
    const t = setInterval(() => setChars((c) => Math.min(c + 1, film.ask.length)), 52);
    return () => clearInterval(t);
  }, [s, still, seen, film.ask.length]);

  const typed = film.ask.slice(0, chars);
  const out = s >= 2 && s < 5; // things outside the phone
  return (
    <div ref={root} className="relative mx-auto h-[600px] w-full max-w-[560px] select-none" aria-label={`نمونه: «${film.ask}» — جویا می‌پرسد، از سرویس‌ها جمع می‌کند و بهترین‌ها را با دلیل پیشنهاد می‌دهد.`} role="img">
      {/* light behind the phone: very soft, only lime and cream */}
      <div aria-hidden className="jf-glow absolute inset-0 -z-10" />
      {/* lines from the phone to the services */}
      <svg aria-hidden viewBox="0 0 560 600" className="pointer-events-none absolute inset-0 hidden size-full sm:block">
        {film.groups.map((g, i) => {
          const x = g.at.x < 200 ? g.at.x + 150 : g.at.x + 10, y = g.at.y + 18, px = g.at.x < 200 ? PHONE.x + 20 : PHONE.x + PHONE.w - 20, py = 300;
          return <path key={`${f}-${i}`} d={`M${px},${py} C${(px + x) / 2},${py} ${(px + x) / 2},${y} ${x},${y}`} fill="none" stroke="#1a1714" strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="4 6" className={cn("jf-line", out && "is-on")} />;
        })}
      </svg>

      {/* the phone */}
      <div className={cn("jf-phone absolute left-1/2 top-[30px] w-[270px] -translate-x-1/2", s === 5 && "is-flat", still && "is-flat")}>
        <div className="relative h-[548px] rounded-[44px] bg-[#1a1714] p-[9px] shadow-[0_40px_80px_-30px_rgba(26,23,20,.55),inset_0_0_0_1px_rgba(255,255,255,.08)]">
          <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] bg-[#f3ede3]">
            <span className="absolute left-1/2 top-2 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-[#1a1714]" />
            <div className="flex items-center gap-1.5 px-4 pb-2 pt-10"><span className="flex size-6 items-center justify-center rounded-[8px] bg-[#1a1714] text-lime"><SearchIcon className="size-3.5" strokeWidth={2.8} /></span><b className="font-display text-[15px]">جویا</b></div>
            <div className="flex flex-1 flex-col gap-2.5 overflow-hidden px-3 text-[12px] leading-6">
              {s === 0 && <span className="m-auto flex flex-col items-center gap-1 text-center"><b className="font-display text-[19px]">امروز دنبال چی هستی؟</b><span className="text-[11px] text-[#8a7d6d]">به زبان خودت بگو</span></span>}
              {s >= 1 && <span key={`u${f}`} className="demo-rise ms-auto max-w-[88%] rounded-[16px] rounded-ee-[5px] bg-[#1a1714] px-3 py-2 text-[#f7f2ea]">{film.ask}</span>}
              {s >= 1 && (
                <span key={`c${f}`} className="demo-rise flex max-w-[92%] flex-col gap-1.5 rounded-[16px] rounded-es-[5px] bg-[#fbf8f3] p-2.5 shadow-sm">
                  <span className="text-[11px] text-[#665c52]">قبل از گشتن، یک سؤال کوتاه:</span>
                  <span className="flex flex-wrap gap-1">{film.clarify.map((c, i) => <span key={c} className={cn("rounded-full px-2 py-0.5 text-[11px] transition-colors duration-500", s >= 1 && film.chosen.includes(c) ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06]")} style={{ transitionDelay: `${600 + i * 260}ms` }}>{c}</span>)}</span>
                </span>
              )}
              {(s === 2 || s === 3) && <span className="demo-rise flex w-fit items-center gap-2 rounded-full bg-[#fbf8f3] px-3 py-1.5 text-[11px] text-[#665c52] shadow-sm"><span className="jf-dot size-2 rounded-full bg-lime-deep" />{film.working}</span>}
              {/* phones: results stay inside the screen */}
              {s === 3 && <span className="flex flex-col gap-1.5 sm:hidden">{film.groups.map((g) => <span key={g.service} className="demo-rise rounded-xl bg-[#fbf8f3] px-2.5 py-1.5 text-[11px] shadow-sm"><b>{g.cards[g.win].t}</b>{g.cards[g.win].p && ` · ${g.cards[g.win].p}`}</span>)}</span>}
              {s >= 4 && (
                <span key={`d${f}`} className="demo-pop flex flex-col gap-1 rounded-[18px] bg-[#1a1714] p-3 text-[#f7f2ea] shadow-sm">
                  <b className="text-[13px]">{film.done.title}</b>
                  {film.done.lines.map((l, i) => <span key={l} className="demo-rise flex items-center gap-1.5 text-[11px]" style={{ animationDelay: `${300 + i * 220}ms` }}><CheckIcon className="size-3 shrink-0 text-lime" strokeWidth={3} />{l}</span>)}
                </span>
              )}
            </div>
            {/* brand moment: the screen gathers into the logo */}
            <div className={cn("jf-brand absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#f3ede3] px-6 text-center", s === 5 && !still && "is-on")}>
              <span className="flex size-16 items-center justify-center rounded-[20px] bg-[#1a1714] text-lime shadow-lg"><SearchIcon className="size-8" strokeWidth={2.6} /></span>
              <b className="font-display text-[26px] leading-tight">جویا</b>
              <span className="text-[13px] leading-6 text-[#4a423a]">دستیار شخصی شما<br />برای کارهای روزمره</span>
            </div>
            <div className="m-2.5 flex items-center gap-2 rounded-[18px] bg-[#fbf8f3] p-1.5 ps-3 shadow-[0_8px_20px_-12px_rgba(26,23,20,.5)]">
              <span className="min-h-[22px] flex-1 truncate text-[12px]">{s === 0 ? <>{typed}<span className="jf-caret ms-px inline-block h-3.5 w-px translate-y-0.5 bg-[#1a1714]" /></> : <span className="text-[#8a7d6d]">سؤال بعدی…</span>}</span>
              <span className={cn("flex size-8 items-center justify-center rounded-full", s === 0 && chars >= film.ask.length ? "jy-tap bg-lime" : "bg-[#1a1714] text-[#f7f2ea]")}><ArrowUpIcon className="size-4" /></span>
            </div>
          </div>
        </div>
      </div>

      {/* outside the phone: services, then their cards, then the picks with reasons (tablet and desktop) */}
      <div className="pointer-events-none absolute inset-0 hidden sm:block">
        {film.groups.map((g, gi) => {
          const dx = 280 - (g.at.x + 75), dy = 300 - g.at.y;
          return (
            <div key={`${f}-${gi}`} className="absolute w-[150px]" style={{ left: g.at.x, top: g.at.y }}>
              <span className={cn("jf-out mb-2 flex w-fit items-center gap-1.5 rounded-full bg-[#1a1714] px-2.5 py-1 text-[11px] font-bold text-[#f7f2ea] shadow-md", out && "is-on")} style={{ "--fx": `${dx}px`, "--fy": `${dy}px`, transitionDelay: `${gi * 180}ms` } as React.CSSProperties}><g.icon className="size-3.5 text-lime" />{g.service}</span>
              <span className="flex flex-col gap-2">
                {g.cards.map((c, ci) => {
                  const win = ci === g.win, on = (s >= 3 && s < 5) || (still && true);
                  return (
                    <span key={c.t} className={cn("jf-out jf-card flex flex-col gap-0.5 rounded-[16px] bg-[#fbf8f3]/95 p-2.5 text-[11px] leading-5 shadow-[0_14px_30px_-18px_rgba(26,23,20,.6)] ring-1 ring-[#1a1714]/[0.06] backdrop-blur", on && "is-on", s === 4 && (win ? "is-win" : "is-dim"))} style={{ "--fx": `${dx}px`, "--fy": `${dy - ci * 70}px`, transitionDelay: s === 3 ? `${gi * 260 + ci * 140}ms` : "0ms" } as React.CSSProperties}>
                      <b className="text-[12px]">{c.t}</b>
                      <span className="flex items-center gap-1 text-[#665c52]">{c.m.includes("★") ? <StarIcon className="size-3 fill-current" /> : <MapPinIcon className="size-3" />}{c.m.replace(" ★", "")}</span>
                      {c.p && <b className="text-[12px]">{c.p} <span className="font-normal text-[#665c52]">تومان</span></b>}
                      {win && <span className={cn("jf-why flex flex-wrap gap-1", (s === 4 || still) && "is-on")}>{g.why.map((w) => <span key={w} className="flex items-center gap-0.5 rounded-full bg-lime px-1.5 text-[10px] font-bold"><CheckIcon className="size-2.5" strokeWidth={3.5} />{w}</span>)}</span>}
                    </span>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>

    </div>
  );
}
