"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CheckIcon, CoffeeIcon, GiftIcon, RecycleIcon, TagIcon, UtensilsIcon } from "@/components/icons/jooya-icons";
import { Phone, PHONE } from "./film/phone";
import { Screen, ASK, type Sc } from "./film/screen";
import { curve, curvePath, kf, p, useFilmTime } from "./film/time";

/**
 * Hero film v2 (Ava, Dec 17): a product motion piece around one real-looking phone. A camera moves with purpose —
 * close on the typed request, close on Jooya understanding it, wide as the request branches into tasks, services
 * and incoming results (with data travelling along the links), close on the picked results, then into the screen for
 * the final answer. Cards around the phone stay flat and sit in two tidy columns; only the phone is 3-D. Two jobs
 * (a birthday plan, a fridge sale) loop through a dive into the screen, so there is no hard reset. Sample data.
 */
const W = 560, H = 600, SCENE = 16000, LOOP = SCENE * 2;
const PX = (W - PHONE.w) / 2, PY = 38; // phone's top-left in the stage
const L = PX, R = PX + PHONE.w; // its left and right edges

// camera: [t, focusX, focusY, scale]; phone: [t, rotateX, rotateY]
const CAM: Record<Sc, number[][]> = {
  plan: [[0, 280, 300, 2.3], [700, 280, 470, 1.72], [3000, 280, 470, 1.72], [3700, 280, 215, 1.5], [5500, 280, 235, 1.45], [6500, 285, 300, 0.84], [10300, 300, 300, 0.88], [10900, 470, 200, 1.28], [11500, 470, 205, 1.3], [12200, 280, 300, 0.95], [12900, 280, 270, 1.48], [15000, 280, 270, 1.55], [16000, 280, 300, 2.3]],
  sell: [[0, 280, 300, 2.3], [700, 280, 470, 1.72], [3000, 280, 470, 1.72], [3700, 280, 300, 1.5], [6100, 280, 310, 1.5], [6800, 270, 300, 0.84], [9200, 260, 300, 0.86], [9900, 470, 290, 1.25], [10900, 470, 300, 1.25], [11600, 280, 300, 0.95], [12400, 280, 300, 1.45], [15000, 280, 300, 1.5], [16000, 280, 300, 2.3]],
};
const TURN: Record<Sc, number[][]> = {
  plan: [[0, 0, 0], [5600, 0, 0], [6500, 3, -9], [10200, 3, -9], [10900, 2, 8], [11600, 2, 8], [12400, 0, 0]],
  sell: [[0, 0, 0], [6100, 0, 0], [6800, 3, -8], [9200, 3, -8], [9900, 2, 9], [11000, 2, 9], [11800, 0, 0]],
};

export function HeroFilm() {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const [still, setStill] = useState<number | null>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setK(Math.min(1, el.clientWidth / W));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.1 }); io.observe(el);
    const t = setTimeout(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(10700); }, 0);
    return () => { ro.disconnect(); io.disconnect(); clearTimeout(t); };
  }, []);
  const t = useFilmTime(LOOP, still, seen);
  const sc: Sc = t < SCENE ? "plan" : "sell";
  const u = t % SCENE;
  const [fx, fy, s] = kf(u, CAM[sc]);
  const [rx, ry] = kf(u, TURN[sc]);
  return (
    <div ref={box} className="relative mx-auto w-full max-w-[560px] select-none" style={{ height: H * k }} role="img" aria-label={`نمونه: «${ASK[sc]}» — جویا درخواست را به چند کار تبدیل می‌کند، از سرویس‌ها جمع می‌کند، بهترین‌ها را با دلیل انتخاب می‌کند و نتیجه را در گوشی می‌آورد.`}>
      <div className="absolute left-0 top-0 overflow-hidden rounded-[28px]" style={{ width: W, height: H, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(42%_38%_at_50%_52%,rgb(200_245_96/0.22),transparent_72%)]" />
        {/* the world, moved by the camera */}
        <div className="absolute left-0 top-0" style={{ width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2}px,${H / 2}px) scale(${s}) translate(${-fx}px,${-fy}px)` }}>
          <span aria-hidden className="absolute rounded-[50%] bg-[#1a1714]/25 blur-xl" style={{ left: PX + 20, top: PY + PHONE.h - 6, width: PHONE.w - 40, height: 26 }} />
          {sc === "plan" ? <PlanWorld u={u} /> : <SellWorld u={u} />}
          <div className="absolute" style={{ left: PX, top: PY, width: PHONE.w, height: PHONE.h, perspective: 1500 }}>
            <Phone rx={rx} ry={ry} glare={Math.abs(ry) / 9}><Screen sc={sc} u={u} /></Phone>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- pieces of the world ---------- */
type Pt = [number, number];
function Link({ a, b, u, from, dir = 1, until = 11300 }: { a: Pt; b: Pt; u: number; from: number; dir?: 1 | -1; until?: number }) {
  const grow = p(u, from, from + 600), gone = 1 - p(u, until, until + 600);
  if (grow <= 0 || gone <= 0) return null;
  const dots = u > from + 600 && u < until ? [0, 0.5].map((o) => ((u - from) / 1400 + o) % 1) : [];
  return (
    <g opacity={gone}>
      <path d={curvePath(a, b)} fill="none" stroke="#1a1714" strokeOpacity={0.28} strokeWidth={1.2} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - grow} />
      {dots.map((k, i) => { const [x, y] = curve(dir === 1 ? a : b, dir === 1 ? b : a, k); return <circle key={i} cx={x} cy={y} r={2.6} fill="#8fbf1f" opacity={Math.sin(k * Math.PI)} />; })}
    </g>
  );
}
const enter = (u: number, a: number, dx: number, dy = 0): CSSProperties => { const k = p(u, a, a + 550); return { opacity: k, transform: `translate(${(1 - k) * dx}px,${(1 - k) * dy}px) scale(${0.92 + 0.08 * k})` }; };
/** Winners fly into the phone at the end; the rest fade. */
const settle = (u: number, win: boolean, x: number, y: number): CSSProperties => {
  const k = p(u, 11300, 12200);
  if (k <= 0) return {};
  if (!win) return { opacity: 1 - k };
  return { transform: `translate(${(280 - x) * k}px,${(330 - y) * k}px) scale(${1 - 0.45 * k})`, opacity: 1 - p(u, 11900, 12300) };
};

function Node({ x, y, w = 112, icon: I, title, sub, style }: { x: number; y: number; w?: number; icon: (p: { className?: string }) => ReactNode; title: string; sub: string; style?: CSSProperties }) {
  return (
    <div className="absolute flex items-center gap-2 rounded-[14px] bg-[#1a1714] px-2.5 py-2 text-[#f7f2ea] shadow-[0_10px_24px_-14px_rgba(26,23,20,.7)]" style={{ left: x, top: y - 20, width: w, ...style }}>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-[#1a1714]"><I className="size-3.5" /></span>
      <span className="flex min-w-0 flex-col leading-tight"><b className="text-[11px]">{title}</b><span className="truncate text-[9px] text-[#b3a797]">{sub}</span></span>
    </div>
  );
}
function Card({ x, y, title, meta, win, why, u, style }: { x: number; y: number; title: string; meta: string; win?: boolean; why?: string[]; u: number; style: CSSProperties }) {
  const pick = win && u > 10300;
  const dim = !win && u > 10300 && u < 11300;
  return (
    <div className="absolute w-[128px] rounded-[12px] bg-[#fbf8f3] px-2.5 py-1.5 ring-1 ring-[#1a1714]/[0.07]" style={{ left: x, top: y, boxShadow: pick ? "0 0 0 2px var(--lime), 0 14px 28px -16px rgba(26,23,20,.6)" : "0 10px 24px -16px rgba(26,23,20,.6)", ...style, ...(dim ? { opacity: 0.4 } : {}) }}>
      <b className="block truncate text-[10px] leading-[1.6]">{title}</b>
      <span className="block truncate text-[9px] text-[#665c52]">{meta}</span>
      {pick && why && <span className="absolute -top-4 end-1.5 flex gap-0.5" style={{ opacity: p(u, 10300, 10650) }}>{why.map((w) => <span key={w} className="flex items-center gap-0.5 rounded-full bg-lime px-1.5 text-[8.5px] font-bold"><CheckIcon className="size-2" strokeWidth={2.4} />{w}</span>)}</span>}
    </div>
  );
}

/* ---------- birthday plan: tasks branch out on the left, results come back on the right ---------- */
const TASKS = [
  { title: "کادو", sub: "دیجی‌کالا · ترب", icon: GiftIcon, y: 165 },
  { title: "شام", sub: "بلد · نزدیک ونک", icon: UtensilsIcon, y: 300 },
  { title: "بعدش", sub: "بلد · کافه", icon: CoffeeIcon, y: 435 },
];
type Res = { t: string; m: string; win?: boolean; why?: string[] };
const GROUPS: { y: number; cards: Res[] }[] = [
  { y: 112, cards: [{ t: "ادوپرفیوم گل‌ها", m: "۱٬۶۵۰٬۰۰۰ · ترب", win: true, why: ["ارزان‌ترین", "در بودجه"] }, { t: "ست هدیه‌ی عطر", m: "۱٬۹۸۰٬۰۰۰ · دیجی‌کالا" }, { t: "عطر جیبی", m: "۱٬۷۲۰٬۰۰۰ · دیجی‌کالا" }] },
  { y: 280, cards: [{ t: "رستوران ایتالیایی ونک", m: "۸۰۰ متر · ۴٫۶", win: true, why: ["نزدیک‌تر"] }, { t: "پاستاخانه‌ی کوچک", m: "۱٫۹ کیلومتر · ۴٫۴" }] },
  { y: 418, cards: [{ t: "کافه‌ی حیاط", m: "۳۰۰ متر از رستوران", win: true, why: ["همان نزدیکی"] }, { t: "کافه‌کتاب نارنج", m: "۶۰۰ متر" }] },
];
function PlanWorld({ u }: { u: number }) {
  const RX = R + 26;
  return (
    <>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={W} height={H}>
        {TASKS.map((tk, i) => <Link key={tk.title} a={[L + 4, 260 + i * 36]} b={[118, tk.y]} u={u} from={6000 + i * 220} />)}
        {GROUPS.map((g, i) => <Link key={i} a={[RX, g.y + 18]} b={[R - 4, 270 + i * 36]} u={u} from={7900 + i * 500} />)}
      </svg>
      {TASKS.map((tk, i) => <Node key={tk.title} x={4} y={tk.y} icon={tk.icon} title={tk.title} sub={tk.sub} style={{ ...enter(u, 6200 + i * 220, 40), ...settle(u, false, 0, 0) }} />)}
      {GROUPS.map((g, gi) => g.cards.map((c, ci) => {
        const x = RX, y = g.y + ci * 44, at = 8100 + gi * 500 + ci * 180;
        return <Card key={`${gi}-${ci}`} x={x} y={y} title={c.t} meta={c.m} win={c.win} why={c.why} u={u} style={{ ...enter(u, at, 50), ...settle(u, !!c.win, x + 64, y + 18) }} />;
      }))}
    </>
  );
}

/* ---------- fridge sale: market ads gather on the left, the price and the ad take shape on the right ---------- */
const ADS = [["ال‌جی، ۷ سال", "۲۲٫۵ م"], ["ال‌جی ۲۴ فوت", "۲۱ م"], ["ال‌جی، ۹ سال", "۱۹٫۵ م"], ["ال‌جی دوقلو", "۱۸٫۸ م"], ["ال‌جی، ۸ سال", "۲۰ م"], ["ال‌جی نقره‌ای", "۲۰٫۸ م"], ["ال‌جی، ۱۰ سال", "۱۸ م"], ["ال‌جی ساید", "۲۴ م"]];
const BARS = [0.35, 0.55, 0.8, 1, 0.9, 0.6, 0.4, 0.25];
function SellWorld({ u }: { u: number }) {
  const RX = R + 26;
  return (
    <>
      <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={W} height={H}>
        <Link a={[L + 4, 300]} b={[118, 150]} u={u} from={6500} />
        <Link a={[RX, 250]} b={[R - 4, 300]} u={u} from={8600} />
        <Link a={[RX, 420]} b={[R - 4, 340]} u={u} from={10200} />
      </svg>
      <Node x={4} y={150} icon={RecycleIcon} title="دیوار" sub="آگهی‌های مشابه، تهران" style={{ ...enter(u, 6700, 40), ...settle(u, false, 0, 0) }} />
      {ADS.map(([t, pr], i) => {
        const x = 4 + (i % 2) * 58, y = 190 + Math.floor(i / 2) * 64;
        return (
          <div key={t} className="absolute w-[54px] rounded-[10px] bg-[#fbf8f3] p-1.5 shadow-[0_8px_18px_-14px_rgba(26,23,20,.6)] ring-1 ring-[#1a1714]/[0.07]" style={{ left: x, top: y, ...enter(u, 7100 + i * 170, -30), ...settle(u, false, 0, 0) }}>
            <span className="block h-5 rounded-[4px] bg-[#e7e0d4]" />
            <span className="mt-1 block truncate text-[7.5px] text-[#665c52]">{t}</span>
            <b className="block text-[9px]">{pr}</b>
          </div>
        );
      })}
      {/* the price picture: bars from the ads, then the range */}
      <div className="absolute w-[130px] rounded-[14px] bg-[#fbf8f3] p-2.5 shadow-[0_12px_26px_-16px_rgba(26,23,20,.6)] ring-1 ring-[#1a1714]/[0.07]" style={{ left: RX, top: 190, ...enter(u, 8700, 50), ...settle(u, true, RX + 64, 250) }}>
        <b className="block text-[10px]">قیمت ۲۴ آگهی</b>
        <span className="relative mt-2 flex h-16 items-end gap-1">
          <span className="absolute inset-y-0 rounded-[4px] bg-lime/50" style={{ insetInlineStart: "25%", width: "50%", opacity: p(u, 9900, 10300) }} />
          {BARS.map((b, i) => <span key={i} className="relative flex-1 rounded-t-[3px] bg-[#1a1714]" style={{ height: `${b * 100 * p(u, 9000 + i * 90, 9450 + i * 90)}%` }} />)}
        </span>
        <span className="mt-1.5 flex items-center gap-1 text-[10px]" style={{ opacity: p(u, 10100, 10450) }}><TagIcon className="size-3" /><b>۱۹ تا ۲۲ میلیون</b></span>
      </div>
      <div className="absolute w-[130px] rounded-[14px] bg-[#fbf8f3] p-2.5 ring-1 ring-[#1a1714]/[0.07]" style={{ left: RX, top: 390, ...enter(u, 10400, 50), ...settle(u, true, RX + 64, 420), boxShadow: u > 10700 ? "0 0 0 2px var(--lime)" : "0 12px 26px -16px rgba(26,23,20,.6)" }}>
        <b className="block text-[10px]">متن آگهی</b>
        {[1, 0.8, 0.9, 0.55].map((w, i) => <span key={i} className="mt-1 block h-1.5 rounded-full bg-[#1a1714]/15" style={{ width: `${w * 100 * p(u, 10550 + i * 150, 10800 + i * 150)}%` }} />)}
      </div>
    </>
  );
}
