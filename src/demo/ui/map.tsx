"use client";
import { cn } from "@/lib/utils";
import { NeshanMap } from "./neshan";

// A drawn map of Tehran for the demos (offline, on brand). Not a real map: positions are approximate and the
// presenter labels the data as sample. Coordinates are in a 400×300 box, north up.
export type Pin = { id: string; x: number; y: number; label?: string; price?: string; tone?: "ink" | "lime" | "sand" };
type Line = { points: [number, number][]; color: string; dashed?: boolean; width?: number };

const ROADS: [number, number][][] = [
  [[205, 18], [203, 70], [200, 120], [196, 170], [192, 230], [188, 296]], // Valiasr
  [[20, 122], [120, 120], [200, 120], [300, 118], [390, 116]], // Hemmat
  [[60, 205], [140, 202], [230, 200], [330, 198], [392, 196]], // Azadi – Enghelab
  [[150, 30], [148, 110], [146, 200], [142, 296]], // Chamran
  [[250, 40], [255, 120], [262, 200], [270, 296]], // Modarres
  [[10, 60], [100, 66], [205, 70], [320, 62], [392, 58]], // Chamran north / Niayesh
  [[20, 260], [120, 256], [190, 254], [300, 250], [392, 248]], // South
  [[40, 40], [60, 120], [62, 205], [70, 296]], // Ashrafi
  [[330, 30], [334, 118], [338, 198], [342, 296]], // Resalat area
];
const PARKS: [number, number, number, number][] = [[160, 135, 24, 16], [100, 150, 18, 12], [280, 140, 22, 14], [215, 230, 20, 12], [40, 170, 16, 12]];
export const PLACES: Record<string, { x: number; y: number; name: string }> = {
  tajrish: { x: 205, y: 24, name: "تجریش" },
  vanak: { x: 200, y: 98, name: "ونک" },
  saadat: { x: 110, y: 58, name: "سعادت‌آباد" },
  shahrak: { x: 70, y: 92, name: "شهرک غرب" },
  poonak: { x: 40, y: 135, name: "پونک" },
  janat: { x: 24, y: 175, name: "جنت‌آباد" },
  azadi: { x: 60, y: 205, name: "میدان آزادی" },
  enghelab: { x: 230, y: 200, name: "انقلاب" },
  darvazeh: { x: 205, y: 215, name: "دروازه دولت" },
  tehranpars: { x: 360, y: 150, name: "تهرانپارس" },
};

// Where the drawing's neighbourhoods really are, so the same scenes can sit on the real Neshan map.
const REAL: Record<string, { lat: number; lng: number }> = {
  tajrish: { lat: 35.8044, lng: 51.4339 }, vanak: { lat: 35.7575, lng: 51.41 }, saadat: { lat: 35.7786, lng: 51.378 },
  shahrak: { lat: 35.7576, lng: 51.37 }, poonak: { lat: 35.7605, lng: 51.3305 }, janat: { lat: 35.748, lng: 51.302 },
  azadi: { lat: 35.6997, lng: 51.338 }, enghelab: { lat: 35.701, lng: 51.392 }, darvazeh: { lat: 35.7007, lng: 51.426 },
  tehranpars: { lat: 35.7385, lng: 51.547 },
};
/** A point of the 400×300 drawing on the real map: weighted by the nearest known neighbourhoods. */
export function toLatLng(x: number, y: number) {
  let wSum = 0, lat = 0, lng = 0;
  for (const [id, p] of Object.entries(PLACES)) {
    const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
    const w = 1 / (d2 + 25) ** 1.5;
    lat += w * (REAL[id].lat - (y - p.y) * 0.00062); lng += w * (REAL[id].lng + (x - p.x) * 0.00095); wSum += w;
  }
  return { lat: lat / wSum, lng: lng / wSum };
}

type MapProps = {
  pins?: Pin[]; active?: string; me?: { x: number; y: number }; lines?: Line[]; focus?: { x: number; y: number; z: number };
  className?: string; onPin?: (id: string) => void; pick?: { x: number; y: number };
};
/** The real Neshan map when the map key is set; the drawn map otherwise. */
export function TehranMap(props: MapProps) {
  const { pins = [], active, me, lines = [], focus, className, onPin, pick } = props;
  const L = (p: { x: number; y: number }) => toLatLng(p.x, p.y);
  const at = active ? pins.findIndex((p) => p.id === active) : -1;
  return (
    <NeshanMap
      className={className}
      pins={pins.map((p) => ({ ...L(p), label: p.price ?? p.label ?? "", tone: p.tone }))}
      me={me ? L(me) : undefined}
      lines={lines.map((l) => ({ points: l.points.map(([x, y]) => toLatLng(x, y)), color: l.color, dashed: l.dashed, width: l.width }))}
      active={at >= 0 ? at : undefined}
      onPin={(i) => onPin?.(pins[i].id)}
      pick={!!pick}
      center={pick ? L(pick) : focus && focus.z > 1.2 ? L(focus) : undefined}
      zoom={pick ? 16 : focus ? 12 + Math.round(focus.z * 1.5) : undefined}
      fallback={<DrawnMap {...props} />}
    />
  );
}

function DrawnMap({ pins = [], active, me, lines = [], focus, className, onPin, pick }: MapProps) {
  const z = focus?.z ?? 1;
  const tx = focus ? 200 - focus.x * z : 0;
  const ty = focus ? 150 - focus.y * z : 0;
  return (
    <div className={cn("relative overflow-hidden bg-[#ece3d4]", className)}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 size-full" role="img" aria-label="نقشه تهران (نمونه)">
        <g style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transition: "transform 900ms cubic-bezier(.2,.8,.2,1)" }}>
          <rect x="-200" y="-200" width="800" height="700" fill="#ece3d4" />
          <path d="M-200 -200 H600 V14 C520 26 470 6 400 18 C330 30 280 4 200 14 C120 24 70 2 0 16 C-60 26 -120 10 -200 20 Z" fill="#dccfba" />
          <path d="M-200 -200 H600 V-4 C520 8 460 -12 380 0 C300 12 240 -14 160 -2 C90 8 40 -10 -200 0 Z" fill="#d2c3ab" />
          {PARKS.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="5" fill="#cfdcae" />)}
          {ROADS.map((r, i) => <polyline key={i} points={r.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fbf8f3" strokeWidth={i < 3 ? 5 : 3} strokeLinecap="round" strokeLinejoin="round" />)}
          {ROADS.map((r, i) => <polyline key={`c${i}`} points={r.map((p) => p.join(",")).join(" ")} fill="none" stroke="#d6c9b4" strokeWidth={i < 3 ? 1 : 0.6} strokeLinecap="round" opacity=".7" />)}
          {Object.values(PLACES).map((p) => <text key={p.name} x={p.x} y={p.y - 6} textAnchor="middle" fontSize="7.5" fill="#8a7d6d" fontFamily="var(--font-estedad)">{p.name}</text>)}
          {lines.map((l, i) => (
            <polyline key={`l${i}`} points={l.points.map((p) => p.join(",")).join(" ")} fill="none" stroke={l.color} strokeWidth={l.width ?? 3.5} strokeDasharray={l.dashed ? "4 4" : undefined} strokeLinecap="round" strokeLinejoin="round" className="demo-draw" />
          ))}
          {me && (
            <g transform={`translate(${me.x} ${me.y})`}>
              <circle r="12" fill="#1d4f91" opacity=".14" className="demo-ping" />
              <circle r="4.5" fill="#1d4f91" stroke="#fff" strokeWidth="1.6" />
            </g>
          )}
        </g>
      </svg>
      {/* Pins in HTML so they stay crisp and tappable at any zoom. */}
      {pins.map((p) => {
        const left = ((p.x * z + tx) / 400) * 100;
        const top = ((p.y * z + ty) / 300) * 100;
        const on = active === p.id;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPin?.(p.id)}
            style={{ left: `${left}%`, top: `${top}%`, transition: "left 900ms cubic-bezier(.2,.8,.2,1), top 900ms cubic-bezier(.2,.8,.2,1)" }}
            className={cn(
              "demo-pop absolute z-10 flex -translate-x-1/2 -translate-y-full items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-bold shadow-md transition-transform",
              on ? "z-20 scale-110 bg-lime text-[#1a1714] ring-2 ring-[#1a1714]" : p.tone === "sand" ? "bg-[#fbf8f3] text-[#1a1714]" : "bg-[#1a1714] text-[#f7f2ea]",
            )}
            aria-label={p.label}
          >
            {p.price ?? p.label}
            <span className={cn("absolute left-1/2 top-full size-2 -translate-x-1/2 -translate-y-1 rotate-45", on ? "bg-lime" : p.tone === "sand" ? "bg-[#fbf8f3]" : "bg-[#1a1714]")} aria-hidden />
          </button>
        );
      })}
      {pick && (
        <div style={{ left: `${((pick.x * z + tx) / 400) * 100}%`, top: `${((pick.y * z + ty) / 300) * 100}%`, transition: "left 900ms ease, top 900ms ease" }} className="absolute z-30 -translate-x-1/2 -translate-y-full" aria-hidden>
          <svg width="34" height="44" viewBox="0 0 34 44" className="demo-drop drop-shadow-md"><path d="M17 43C17 43 32 27 32 16A15 15 0 0 0 2 16C2 27 17 43 17 43Z" fill="#1a1714" /><circle cx="17" cy="16" r="6" fill="#c8f560" /></svg>
          <span className="absolute left-1/2 top-full h-1.5 w-4 -translate-x-1/2 rounded-full bg-black/20 blur-[1px]" />
        </div>
      )}
      <span className="absolute bottom-1.5 left-2 rounded bg-white/70 px-1.5 text-[10px] text-[#665c52]">نقشه‌ی نمونه</span>
    </div>
  );
}
