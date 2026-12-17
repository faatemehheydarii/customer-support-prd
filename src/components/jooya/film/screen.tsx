import { ArrowUpIcon, CheckIcon, ImageIcon, MicIcon, SearchIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import { clamp, p } from "./time";

// What the phone shows: the real Jooya chat, 2-D, in the product's own styles (dark bubble for the person, cream for
// Jooya, ink-stroked action cards, lime only for what was picked). Driven by the scenario's local time u (ms).
export type Sc = "plan" | "sell";
export const ASK: Record<Sc, string> = {
  plan: "تولد سارا پنج‌شنبه‌ست؛ یه کادو تا ۲ میلیون و یه شام دنج نزدیک ونک",
  sell: "یخچالم کهنه شده، می‌خوام بفروشمش",
};
const fa = (n: number) => n.toLocaleString("fa-IR");
const show = (u: number, a: number, d = 350) => ({ opacity: p(u, a, a + d), transform: `translateY(${(1 - p(u, a, a + d)) * 10}px)` });

export function Screen({ sc, u }: { sc: Sc; u: number }) {
  const ask = ASK[sc];
  const typed = ask.slice(0, Math.floor(clamp((u - 700) / 2300) * ask.length));
  const sent = u > 3150;
  const fade = 1 - p(u, 15200, 15800);
  return (
    <div className="flex size-full flex-col text-[#1a1714]" style={{ opacity: fade }}>
      <div className="flex items-center gap-1.5 px-4 pb-2 pt-10"><span className="flex size-6 items-center justify-center rounded-[8px] bg-[#1a1714] text-lime"><SearchIcon className="size-3.5" strokeWidth={2.2} /></span><b className="font-display text-[15px]">جویا</b><span className="ms-auto rounded-full bg-[#fbf8f3] px-2 py-0.5 text-[9px] text-[#665c52]">ونک</span></div>
      <div className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-3 text-[11px] leading-[1.7]">
        {!sent && <span className="m-auto flex flex-col items-center gap-0.5 text-center"><b className="font-display text-[18px]">امروز دنبال چی هستی؟</b><span className="text-[10px] text-[#8a7d6d]">به زبان خودت بگو</span></span>}
        {sent && <span className="ms-auto max-w-[86%] rounded-[16px] rounded-ee-[5px] bg-[#1a1714] px-3 py-2 text-[#f7f2ea]" style={show(u, 3150)}>{ask}</span>}
        {sc === "plan" ? <PlanScreen u={u} /> : <SellScreen u={u} />}
      </div>
      <div className="m-2.5 flex flex-col rounded-[18px] bg-[#fbf8f3] p-1.5 shadow-[0_8px_20px_-12px_rgba(26,23,20,.5)] ring-1 ring-[#1a1714]/10">
        <span className="min-h-[20px] px-2 pt-1 text-[11px]">{!sent ? <>{typed}<span className="ms-px inline-block h-3 w-px translate-y-0.5 bg-[#1a1714]" style={{ opacity: Math.floor(u / 450) % 2 }} /></> : <span className="text-[#8a7d6d]">سؤال بعدی…</span>}</span>
        <span className="flex items-center gap-1 text-[#665c52]"><span className="ms-1 text-[9px]">ونک</span><span className="ms-auto" /><ImageIcon className="size-4" /><MicIcon className="size-4" /><span className={cn("ms-1 flex size-7 items-center justify-center rounded-full", !sent && typed.length === ask.length ? "bg-lime text-[#1a1714]" : "bg-[#1a1714] text-[#f7f2ea]")} style={{ transform: `scale(${u > 2950 && u < 3250 ? 0.86 : 1})` }}><ArrowUpIcon className="size-3.5" /></span></span>
      </div>
    </div>
  );
}

function Working({ u, from, to, text, total }: { u: number; from: number; to: number; text: string; total: number }) {
  if (u < from || u > to) return null;
  const n = Math.floor(total * p(u, from + 300, to - 500));
  return (
    <span className="flex w-fit items-center gap-2 rounded-full bg-[#fbf8f3] px-3 py-1.5 text-[10px] text-[#665c52] shadow-sm" style={show(u, from)}>
      <span className="size-1.5 rounded-full bg-lime-deep" style={{ opacity: 0.4 + 0.6 * Math.abs(Math.sin(u / 220)) }} />{text}<b className="text-[#1a1714]">{fa(n)}</b>
    </span>
  );
}

function PlanScreen({ u }: { u: number }) {
  const chips = ["تولد", "کادو تا ۲ میلیون", "شام دنج", "نزدیک ونک"];
  return (
    <>
      {u > 3700 && (
        <span className="flex max-w-[92%] flex-col gap-1.5 rounded-[16px] rounded-es-[5px] bg-[#fbf8f3] p-2.5 shadow-sm" style={show(u, 3700)}>
          <span className="text-[10px] text-[#665c52]">فهمیدم؛ سه کار با هم:</span>
          <span className="flex flex-wrap gap-1">{chips.map((c, i) => <span key={c} className="rounded-full bg-[#1a1714]/[0.06] px-2 py-0.5 text-[10px]" style={{ opacity: p(u, 4000 + i * 260, 4250 + i * 260), transform: `scale(${0.8 + 0.2 * p(u, 4000 + i * 260, 4250 + i * 260)})` }}>{c}</span>)}</span>
        </span>
      )}
      <Working u={u} from={5800} to={11600} text="گزینه‌های بررسی‌شده" total={26} />
      {u > 11900 && (
        <span className="flex flex-col gap-1 rounded-[14px] bg-[#fbf8f3] p-2.5 ring-1 ring-[#1a1714]" style={show(u, 11900)}>
          <b className="text-[12px]">برنامه‌ی پنج‌شنبه</b>
          {[["کادو", "ادوپرفیوم گل‌ها · ۱٫۶۵ میلیون"], ["شام", "رستوران ایتالیایی ونک"], ["بعدش", "کافه‌ی حیاط، ۳۰۰ متر"]].map(([k, v], i) => (
            <span key={k} className="flex items-center gap-1.5 text-[10px]" style={show(u, 12150 + i * 380)}><span className="flex size-3.5 items-center justify-center rounded-full bg-lime"><CheckIcon className="size-2.5" strokeWidth={2.2} /></span><b>{k}:</b>{v}</span>
          ))}
          <span className="mt-1 text-[9px] text-[#8a7d6d]" style={show(u, 13400)}>خرید و رزرو فقط با تأیید شما</span>
        </span>
      )}
    </>
  );
}

function SellScreen({ u }: { u: number }) {
  const brands = ["اسنوا", "ال‌جی", "سامسونگ", "بوش"];
  const pick = u > 4700, age = u > 5300 ? 8 : u > 5000 ? 7 : 0;
  return (
    <>
      {u > 3700 && (
        <span className="flex flex-col gap-1.5 rounded-[14px] bg-[#fbf8f3] p-2.5 ring-1 ring-[#1a1714]" style={show(u, 3700)}>
          <b className="text-[11px]">برای قیمت‌گذاری، دو چیز بگویید:</b>
          <span className="flex items-center justify-between border-t border-[#1a1714]/10 pt-1.5"><b className="text-[10px]">برند</b><span className="rounded-full bg-[#1a1714]/[0.06] p-0.5 text-[9px]"><span className="px-1.5 text-[#665c52]">ایرانی</span><span className="rounded-full bg-[#fbf8f3] px-1.5 font-bold shadow-sm">خارجی</span></span></span>
          <span className="flex flex-wrap gap-1">{brands.map((b) => <span key={b} className={cn("rounded-full px-2 py-0.5 text-[10px]", pick && b === "ال‌جی" ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06]")}>{b}</span>)}</span>
          <span className="flex items-center justify-between border-t border-[#1a1714]/10 pt-1.5"><b className="text-[10px]">چند سال کار کرده؟</b><span className="flex items-center gap-2 rounded-full bg-white px-2 text-[10px] ring-1 ring-[#1a1714]/15">−<b className="w-4 text-center">{age ? fa(age) : ""}</b>+</span></span>
          <span className={cn("mt-0.5 w-fit self-end rounded-full px-3 py-1 text-[10px] font-bold", u > 5900 ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/30 text-[#f7f2ea]")} style={{ transform: `scale(${u > 5900 && u < 6150 ? 0.9 : 1})` }}>قیمت‌گذاری کن</span>
        </span>
      )}
      <Working u={u} from={6400} to={11600} text="آگهی‌های مشابه" total={24} />
      {u > 11900 && (
        <span className="flex flex-col gap-1 rounded-[14px] bg-[#fbf8f3] p-2.5 ring-1 ring-[#1a1714]" style={show(u, 11900)}>
          <span className="text-[9px] text-[#665c52]">قیمت پیشنهادی، از ۲۴ آگهی</span>
          <b className="text-[14px]">۱۹ تا ۲۲ میلیون</b>
          <span className="rounded-[8px] bg-white p-2 text-[10px] leading-[1.6] ring-1 ring-[#1a1714]/10" style={show(u, 12400)}><b>یخچال فریزر ال‌جی ۲۴ فوت سالم</b><br />۸ سال کارکرد، سالم و بی‌مشکل. قیمت ۲۰ میلیون، قابل مذاکره.</span>
          <span className="flex gap-1.5" style={show(u, 12900)}><span className="rounded-full bg-[#1a1714]/[0.07] px-2 py-0.5 text-[9px] font-bold">کپی عنوان</span><span className="rounded-full bg-[#1a1714]/[0.07] px-2 py-0.5 text-[9px] font-bold">کپی توضیحات</span><span className="rounded-full bg-[#1a1714] px-2 py-0.5 text-[9px] font-bold text-[#f7f2ea]">ثبت در دیوار</span></span>
        </span>
      )}
    </>
  );
}
