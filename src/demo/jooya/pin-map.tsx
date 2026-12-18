"use client";
import { cn } from "@/lib/utils";
import { NeshanMap } from "../ui/neshan";

// Real coordinates, drawn simply: the points are placed by their latitude and longitude inside a box that fits them.
// No streets are drawn, so nothing on it is invented; «باز کردن در بلد» gives the real map.
type P = { lat: number; lng: number; label: string };
/** Real Neshan map when the map key is set; the simple drawing below otherwise. */
export function PinMap(props: { points: P[]; me?: { lat: number; lng: number }; line?: { lat: number; lng: number }[]; active?: number; onPick?: (i: number) => void; className?: string }) {
  const { points, me, line, active, onPick, className } = props;
  return <NeshanMap className={cn("rounded-[26px]", className)} pins={points} me={me} lines={line && line.length > 1 ? [{ points: line, dashed: true }] : []} active={active} onPin={onPick} fallback={<SketchPins {...props} />} />;
}

function SketchPins({ points, me, line, active, onPick, className }: { points: P[]; me?: { lat: number; lng: number }; line?: { lat: number; lng: number }[]; active?: number; onPick?: (i: number) => void; className?: string }) {
  const all = [...points, ...(me ? [{ ...me, label: "" }] : [])];
  if (all.length === 0) return null;
  let n = Math.max(...all.map((p) => p.lat)), s = Math.min(...all.map((p) => p.lat)), e = Math.max(...all.map((p) => p.lng)), w = Math.min(...all.map((p) => p.lng));
  const padLat = Math.max((n - s) * 0.18, 0.004), padLng = Math.max((e - w) * 0.18, 0.005);
  n += padLat; s -= padLat; e += padLng; w -= padLng;
  const x = (lng: number) => ((lng - w) / (e - w)) * 100, y = (lat: number) => ((n - lat) / (n - s)) * 100;
  return (
    <div className={cn("relative overflow-hidden rounded-[26px] bg-[#ece3d4] bg-[radial-gradient(circle,rgb(26_23_20/0.07)_1px,transparent_1.2px)] [background-size:14px_14px]", className)}>
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
        {line && line.length > 1 && <polyline points={line.map((p) => `${x(p.lng)},${y(p.lat)}`).join(" ")} fill="none" stroke="#1a1714" strokeWidth=".9" strokeDasharray="2 1.4" strokeLinecap="round" />}
      </svg>
      {me && <span className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#1d4f91] shadow" style={{ left: `${x(me.lng)}%`, top: `${y(me.lat)}%` }} title="شما" />}
      {points.map((p, i) => (
        <button key={i} type="button" onClick={() => onPick?.(i)} style={{ left: `${x(p.lng)}%`, top: `${y(p.lat)}%` }}
          className={cn("demo-pop absolute flex max-w-[140px] -translate-x-1/2 -translate-y-full items-center gap-1 truncate rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md", active === i ? "z-20 bg-lime text-[#1a1714] ring-2 ring-[#1a1714]" : "z-10 bg-[#1a1714] text-[#f7f2ea]")}>
          <span className="truncate">{p.label}</span>
        </button>
      ))}
      {/* inset 12 inside a 26 corner: a pill (14) keeps the curves concentric */}
      <span className="absolute bottom-3 left-3 rounded-[14px] bg-white/85 px-3 py-1 text-[11px] text-[#665c52]">نقشه الان بارگذاری نشد؛ جای نقطه‌ها نسبت به هم درست است</span>
    </div>
  );
}
