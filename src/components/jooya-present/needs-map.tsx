"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * One picture for «problem» and «solution» (Ava, Dec 16): the person's needs sit close together and belong to one
 * life, but the services that answer them are scattered. With Jooya, every need goes through one place.
 */
const NEEDS = [
  { t: "خرید", s: "فروشگاه‌ها" }, { t: "فروش", s: "آگهی‌ها" }, { t: "غذا", s: "سفارش غذا" }, { t: "سفر", s: "اقامتگاه‌ها" },
  { t: "مسیر", s: "نقشه" }, { t: "سرگرمی", s: "بلیت و رویداد" }, { t: "خدمات", s: "نوبت و خدمات" },
];
// Scattered service spots (viewBox 640×460), placed by hand so lines cross like real life does.
const FAR = [[86, 70], [560, 96], [40, 300], [600, 330], [250, 30], [470, 420], [140, 420]];

export function NeedsMap({ joined, dark = false }: { joined: boolean; dark?: boolean }) {
  const [hi, setHi] = useState<number | null>(null);
  const cx = 320, cy = 268, r = 92;
  const ink = dark ? "#f7f2ea" : "#1a1714";
  const soft = dark ? "rgba(247,242,234,.35)" : "rgba(26,23,20,.28)";
  const at = (i: number) => { const a = (i / NEEDS.length) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  // joined: services line up on one arc on the far side of Jooya
  const arc = (i: number) => [80 + (i * 480) / (NEEDS.length - 1), i % 2 ? 86 : 30];

  return (
    <svg viewBox="-40 -6 720 476" className="h-auto max-h-[62dvh] w-full" role="img" aria-label={joined ? "همه‌ی نیازها از یک جا، جویا، به سرویس‌ها می‌رسند" : "نیازها به هم وصل‌اند ولی سرویس‌هایشان پراکنده‌اند"}>
      {/* needs belong together: a quiet ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={soft} strokeDasharray="2 6" />
      {/* lines first, everything solid on top: a line always stops at the edge of its tag or circle (Ava, Dec 17) */}
      {NEEDS.map((n, i) => {
        const [x, y] = at(i);
        const [fx, fy] = joined ? arc(i) : FAR[i];
        const on = hi === null || hi === i;
        return (
          <path key={`l-${n.t}`}
            d={joined ? `M${x},${y} L${cx},${cy} L${fx},${fy}` : `M${x},${y} Q${(x + fx) / 2 + (i % 2 ? 60 : -60)},${(y + fy) / 2} ${fx},${fy}`}
            fill="none" stroke={on ? (joined ? "#8fbf1f" : ink) : soft} strokeWidth={on && hi !== null ? 2.4 : 1.4}
            strokeDasharray={joined ? undefined : "5 6"} style={{ transition: "all .7s cubic-bezier(.2,.8,.2,1)" }} opacity={on ? 1 : 0.35}
          />
        );
      })}
      {NEEDS.map((n, i) => {
        const [x, y] = at(i);
        const [fx, fy] = joined ? arc(i) : FAR[i];
        const on = hi === null || hi === i;
        return (
          <g key={n.t} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)} onFocus={() => setHi(i)} onBlur={() => setHi(null)} tabIndex={0} style={{ cursor: "default", outline: "none" }}>
            <g style={{ transform: `translate(${fx}px, ${fy}px)`, transition: "transform .9s cubic-bezier(.2,.8,.2,1)" }}>
              <rect x={-50} y={-16} width={100} height={32} rx={16} fill={dark ? "#2a2420" : "#fbf8f3"} stroke={on ? (dark ? "rgba(247,242,234,.4)" : "rgba(26,23,20,.3)") : soft} />
              <text textAnchor="middle" dy={5} fontSize={12.5} fill={ink} opacity={on ? 1 : 0.45} style={{ fontFamily: "var(--font-estedad)" }}>{n.s}</text>
            </g>
            <circle cx={x} cy={y} r={27} fill={hi === i ? "#c8f560" : dark ? "#2a2420" : "#1a1714"} stroke={dark ? "rgba(247,242,234,.18)" : "none"} />
            <text x={x} y={y} textAnchor="middle" dy={5} fontSize={13} fontWeight={700} fill={hi === i ? "#1a1714" : "#f7f2ea"} style={{ fontFamily: "var(--font-estedad)" }}>{n.t}</text>
          </g>
        );
      })}
      {/* the person, or Jooya */}
      <g>
        <circle cx={cx} cy={cy} r={joined ? 34 : 22} fill={joined ? "#c8f560" : dark ? "#1a1714" : "#fbf8f3"} stroke={joined ? "none" : soft} style={{ transition: "all .7s" }} />
        <text x={cx} y={cy} textAnchor="middle" dy={6} fontSize={joined ? 16 : 13} fontWeight={800} fill={joined ? "#1a1714" : ink} style={{ fontFamily: "var(--font-estedad)" }}>{joined ? "جویا" : "شما"}</text>
      </g>
    </svg>
  );
}

export function NeedsToggle({ dark }: { dark?: boolean }) {
  const [joined, setJoined] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <NeedsMap joined={joined} dark={dark} />
      <div className={cn("flex rounded-full p-1 text-[13px]", dark ? "bg-white/10" : "bg-[#1a1714]/[0.07]")} role="radiogroup" aria-label="نمایش">
        {[["بدون جویا", false], ["با جویا", true]].map(([t, v]) => (
          <button key={t as string} type="button" role="radio" aria-checked={joined === v} onClick={() => setJoined(v as boolean)}
            className={cn("rounded-full px-4 py-1.5 transition", joined === v ? "bg-lime font-bold text-[#1a1714]" : dark ? "text-[#d8cfc2]" : "text-[#665c52]")}>{t as string}</button>
        ))}
      </div>
    </div>
  );
}
