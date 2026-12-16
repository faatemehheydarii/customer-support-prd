"use client";
import { useEffect, useRef, useState } from "react";
import { BadgeCheckIcon, CheckIcon, LockIcon, MapPinIcon, PauseIcon, PlayIcon, SearchIcon, StarIcon, TruckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Hero mockup (Ava, Dec 16): one real job from ask to order inside a phone, the shopping proof point of the new
 * positioning. It plays on its own; each step can be picked below the phone. Sample data, demo payment.
 */
const STEPS = [
  { key: "ask", label: "می‌گویید", ms: 2600 },
  { key: "clarify", label: "می‌پرسد", ms: 2600 },
  { key: "search", label: "می‌گردد", ms: 1800 },
  { key: "results", label: "پیشنهاد", ms: 3000 },
  { key: "compare", label: "مقایسه", ms: 3000 },
  { key: "address", label: "سبد و آدرس", ms: 3000 },
  { key: "pay", label: "پرداخت با شما", ms: 2600 },
  { key: "done", label: "پیگیری", ms: 3800 },
] as const;

const SHOES = [
  { name: "کفش پیاده‌روی زنانه اسکچرز GoWalk", price: "۴٬۲۰۰٬۰۰۰", src: "دیجی‌کالا", rate: "۴٫۶", tone: "bg-[#e8dfd0]" },
  { name: "کفش پیاده‌روی زنانه آدیداس Duramo", price: "۳٬۷۵۰٬۰۰۰", src: "ترب", rate: "۴٫۴", tone: "bg-[#dfe6d3]" },
  { name: "کفش ورزشی زنانه نایکی Revolution", price: "۴٬۸۰۰٬۰۰۰", src: "دیجی‌استایل", rate: "۴٫۵", tone: "bg-[#e6dde6]" },
];

export function HeroFlow() {
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(true);
  const [still, setStill] = useState(false);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!m.matches) return;
    const t = setTimeout(() => { setStill(true); setPlay(false); setK(STEPS.length - 1); }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setK((x) => (x + 1) % STEPS.length), STEPS[k].ms + (k === STEPS.length - 1 ? 1200 : 0));
    return () => clearTimeout(t);
  }, [k, play]);
  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight, behavior: still ? "auto" : "smooth" }); }, [k, still]);

  const at = (s: (typeof STEPS)[number]["key"]) => STEPS.findIndex((x) => x.key === s) <= k;
  const now = (s: (typeof STEPS)[number]["key"]) => STEPS[k].key === s;

  return (
    <div className="flex flex-col items-center gap-4" onMouseEnter={() => !still && setPlay(false)} onMouseLeave={() => !still && setPlay(true)}>
      {/* the phone */}
      <div className="relative w-[318px] rounded-[54px] bg-[#1a1714] p-[11px] shadow-[0_40px_80px_-30px_rgba(26,23,20,.55),inset_0_0_0_2px_#3a342e] sm:w-[340px]" role="img" aria-label="نمونه‌ی خرید کفش در جویا، از درخواست تا ثبت سفارش">
        <div className="absolute left-1/2 top-[19px] z-20 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
        <div className="relative flex h-[620px] flex-col overflow-hidden rounded-[44px] bg-[#f3ede3] sm:h-[660px]" dir="rtl">
          <div className="flex items-center justify-between px-6 pb-2 pt-12">
            <span className="flex items-center gap-1.5"><span className="flex size-7 items-center justify-center rounded-[9px] bg-[#1a1714] text-lime"><SearchIcon className="size-3.5" strokeWidth={2.8} /></span><b className="font-display text-[17px]">جویا</b></span>
            <span className="rounded-full bg-[#1a1714]/[0.06] px-2.5 py-1 text-[10px] text-[#665c52]">تهران · ونک</span>
          </div>
          <div ref={screen} className="flex flex-1 flex-col gap-2.5 overflow-hidden px-4 pb-24 text-[12.5px] leading-6">
            {at("ask") && <Me typing={now("ask") && !still}>یه کفش پیاده‌روی زنانه می‌خوام، تا ۵ میلیون</Me>}
            {at("clarify") && (
              <Bot>
                <span className="mb-1.5 flex flex-wrap gap-1">{["کفش پیاده‌روی", "زنانه", "تا ۵ میلیون"].map((c) => <Tag key={c}>{c}</Tag>)}</span>
                سایزتان چند است؟
                <span className="mt-1.5 flex gap-1.5">{["۳۷", "۳۸", "۳۹", "۴۰"].map((s) => <span key={s} className={cn("rounded-full px-3 py-1 text-[12px]", s === "۳۸" && k >= 2 ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-white ring-1 ring-[#1a1714]/10", s === "۳۸" && now("clarify") && "jy-tap")}>{s}</span>)}</span>
              </Bot>
            )}
            {at("search") && <Me>سایز ۳۸</Me>}
            {now("search") && (
              <Bot><span className="flex items-center gap-2 text-[#665c52]"><span className="relative flex size-6 items-center justify-center"><span className="absolute size-5 animate-ping rounded-full bg-lime/60" /><SearchIcon className="relative size-4" /></span>دارم در دیجی‌کالا، ترب و دیجی‌استایل می‌گردم…</span></Bot>
            )}
            {at("results") && (
              <div className="demo-rise flex flex-col gap-1.5">
                <span className="text-[11px] text-[#665c52]">۳ گزینه در بودجه‌ی شما، از ۳ فروشگاه:</span>
                {SHOES.map((s, i) => (
                  <div key={s.name} className={cn("flex items-center gap-2.5 rounded-[18px] bg-[#fbf8f3] p-2 shadow-sm", i === 0 && now("results") && "jy-tap ring-2 ring-[#1a1714]")}>
                    <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[13px]", s.tone)}><Shoe /></span>
                    <span className="flex min-w-0 flex-col"><b className="truncate text-[12px]">{s.name}</b><span className="text-[11px]"><b>{s.price}</b> تومان · {s.src} <StarIcon className="inline size-3 fill-current" /> {s.rate}</span></span>
                  </div>
                ))}
              </div>
            )}
            {at("compare") && (
              <Bot>
                <b>این را برایت بخرم؟</b> قبلش با هم‌قیمت‌ها مقایسه کردم:
                <span className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <span className="flex flex-col rounded-xl bg-white p-2 ring-2 ring-[#1a1714]"><b className="text-[11px]">اسکچرز GoWalk</b><span className="text-[11px]">۴٫۲ میلیون · ★ ۴٫۶</span><span className="text-[10px] text-[#665c52]">سبک‌تر، ارسال فردا</span></span>
                  <span className="flex flex-col rounded-xl bg-white p-2"><b className="text-[11px]">آدیداس Duramo</b><span className="text-[11px]">۳٫۷۵ میلیون · ★ ۴٫۴</span><span className="text-[10px] font-bold text-[#2f6b1f]">۴۵۰ هزار ارزان‌تر</span></span>
                </span>
                <span className={cn("mt-2 inline-flex rounded-full bg-[#1a1714] px-3 py-1.5 text-[11.5px] font-bold text-[#f7f2ea]", now("compare") && "jy-tap")}>بله، همان اسکچرز</span>
              </Bot>
            )}
            {at("address") && (
              <Bot>
                <span className="flex items-center gap-1.5"><Ok />به سبد دیجی‌کالا اضافه شد · سایز ۳۸</span>
                <span className="relative mt-2 block h-[92px] overflow-hidden rounded-xl bg-[#e9e1d2]">
                  <svg viewBox="0 0 260 92" className="absolute inset-0 size-full" aria-hidden><path d="M-5 60 C 60 40, 120 80, 270 30" stroke="#fbf8f3" strokeWidth="9" fill="none" /><path d="M90 -5 L 120 100" stroke="#fbf8f3" strokeWidth="6" /><path d="M200 -5 L 170 100" stroke="#fbf8f3" strokeWidth="5" /><rect x="20" y="8" width="44" height="26" rx="5" fill="#dcd2bf" /><rect x="140" y="58" width="50" height="24" rx="5" fill="#d6dccb" /></svg>
                  <MapPinIcon className={cn("absolute left-[46%] top-[22%] size-7 fill-lime text-[#1a1714]", now("address") && "demo-drop")} />
                </span>
                <span className="mt-1.5 block text-[11px]">ونک، خیابان ملاصدرا، کوچه‌ی شیراز</span>
                <span className={cn("mt-1.5 inline-flex rounded-full bg-[#1a1714] px-3 py-1.5 text-[11.5px] font-bold text-[#f7f2ea]", now("address") && "jy-tap")}>تأیید آدرس</span>
              </Bot>
            )}
            {at("pay") && (
              <Bot>
                <b>همه‌چیز آماده است. فقط پرداخت مانده:</b>
                <span className="mt-1.5 flex flex-col gap-0.5 rounded-xl bg-white p-2 text-[11px]">
                  <Row k="کفش" v="۴٬۲۰۰٬۰۰۰" /><Row k="ارسال" v="رایگان · فردا" /><Row k="درگاه" v="انتخاب شد" />
                </span>
                <span className={cn("mt-2 flex items-center justify-center gap-1.5 rounded-full bg-lime py-2 text-[12px] font-bold", now("pay") && "jy-tap")}><LockIcon className="size-3.5" />پرداخت ۴٬۲۰۰٬۰۰۰ تومان</span>
              </Bot>
            )}
            {at("done") && (
              <Bot>
                <span className="flex items-center gap-2"><span className="demo-pop flex size-8 items-center justify-center rounded-full bg-lime"><BadgeCheckIcon className="size-4.5" /></span><b className="text-[13px]">سفارش ثبت شد</b></span>
                <span className="mt-1.5 flex flex-col gap-1 text-[11px]">
                  <span className="flex items-center gap-1.5"><Ok />ثبت سفارش · همین حالا</span>
                  <span className="flex items-center gap-1.5"><Ok />آماده‌سازی در انبار</span>
                  <span className="flex items-center gap-1.5 text-[#665c52]"><TruckIcon className="size-4" />ارسال فردا؛ کد رهگیری را همین‌جا می‌گذارم</span>
                </span>
              </Bot>
            )}
          </div>
          {/* composer */}
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-full bg-[#fbf8f3] p-1.5 ps-4 shadow-md ring-1 ring-[#1a1714]/10">
            <span className="flex-1 truncate text-[12px] text-[#8a7d6d]">سؤال بعدی، یا هر چیز دیگری…</span>
            <span className="flex size-8 items-center justify-center rounded-full bg-lime"><svg viewBox="0 0 24 24" className="size-4" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" stroke="#1a1714" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </div>
        </div>
      </div>

      {/* steps rail */}
      <div className="flex max-w-[360px] flex-wrap items-center justify-center gap-1.5" role="tablist" aria-label="قدم‌های نمونه">
        {STEPS.map((s, i) => (
          <button key={s.key} type="button" role="tab" aria-selected={k === i} onClick={() => { setK(i); setPlay(false); }}
            className={cn("rounded-full px-2.5 py-1 text-[11.5px] transition", k === i ? "bg-[#1a1714] text-[#f7f2ea]" : i < k ? "bg-[#1a1714]/10" : "bg-[#1a1714]/[0.04] text-[#665c52]")}>{s.label}</button>
        ))}
        {!still && <button type="button" onClick={() => setPlay((p) => !p)} aria-label={play ? "مکث" : "پخش"} className="flex size-7 items-center justify-center rounded-full bg-[#1a1714]/[0.06]">{play ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}</button>}
      </div>
      <span className="text-[12px] text-[#8a7d6d]">نمونه با داده‌ی فرضی · پرداخت نمایشی</span>
    </div>
  );
}

function Me({ children, typing }: { children: React.ReactNode; typing?: boolean }) {
  return <span className={cn("demo-rise ms-auto max-w-[85%] rounded-[18px] rounded-ee-md bg-[#1a1714] px-3.5 py-2 text-[#f7f2ea]", typing && "jy-type")}>{children}</span>;
}
function Bot({ children }: { children: React.ReactNode }) {
  return <div className="demo-rise me-auto w-[92%] rounded-[18px] rounded-es-md bg-[#fbf8f3] px-3 py-2.5 shadow-sm">{children}</div>;
}
function Tag({ children }: { children: React.ReactNode }) { return <span className="rounded-full bg-lime px-2 py-0.5 text-[10.5px] font-semibold">{children}</span>; }
function Ok() { return <span className="flex size-4 items-center justify-center rounded-full bg-[#1a1714] text-lime"><CheckIcon className="size-2.5" strokeWidth={3.5} /></span>; }
function Row({ k, v }: { k: string; v: string }) { return <span className="flex justify-between"><span className="text-[#665c52]">{k}</span><span>{v}</span></span>; }
function Shoe() {
  return <svg viewBox="0 0 48 30" className="w-9" aria-hidden><path d="M4 22c0-5 2-12 6-13l9 5c4 2 9 3 15 3 6 0 10 2 10 5v2H4z" fill="#1a1714" /><path d="M4 24h40v3H4z" fill="#c8f560" /><path d="M14 12l3 2M17 10l3 2" stroke="#f3ede3" strokeWidth="1.4" /></svg>;
}
