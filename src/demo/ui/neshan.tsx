"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The real Neshan map (Ava, Dec 16): Neshan's own tiles and style through its official web SDK (OpenLayers build).
 * Needs NESHAN_MAP_KEY (a *web map* key from platform.neshan.org, limited to khaneh-ara.ir). Without the key, or if
 * the SDK does not load, `fallback` (our drawn map) is shown, so nothing breaks.
 */
const SDK = "https://static.neshan.org/sdk/openlayers/v8.1.0/neshan-sdk/v1.0.5/index";
type LL = { lat: number; lng: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the SDK is a global OpenLayers build without types
type OL = any;

let keyP: Promise<string | null> | null = null;
let sdkP: Promise<OL | null> | null = null;
function mapKey() {
  keyP ??= fetch("/api/map-key").then((r) => r.json()).then((j) => (j?.key as string) || null).catch(() => null);
  return keyP;
}
function sdk(): Promise<OL | null> {
  sdkP ??= new Promise((resolve) => {
    const w = window as unknown as { ol?: OL };
    if (w.ol) return resolve(w.ol);
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = `${SDK}.css`;
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = `${SDK}.js`; js.async = true;
    js.onload = () => resolve(w.ol ?? null);
    js.onerror = () => resolve(null);
    document.head.appendChild(js);
    setTimeout(() => resolve(w.ol ?? null), 12000);
  });
  return sdkP;
}

export type NPin = LL & { label: string; tone?: "ink" | "lime" | "sand" };
export type NLine = { points: LL[]; color?: string; dashed?: boolean; width?: number };

export function NeshanMap({ pins = [], me, lines = [], active, onPin, pick, onCenter, center, zoom, className, fallback }: {
  pins?: NPin[]; me?: LL; lines?: NLine[]; active?: number; onPin?: (i: number) => void;
  /** Address picking: a fixed pin in the middle; the map reports its center when it stops moving. */
  pick?: boolean; onCenter?: (p: LL) => void; center?: LL; zoom?: number; className?: string; fallback: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<OL>(null);
  const layer = useRef<OL>(null);
  const marks = useRef<OL[]>([]);
  const [ok, setOk] = useState<boolean | null>(null);
  const cb = useRef({ onPin, onCenter });
  useEffect(() => { cb.current = { onPin, onCenter }; });

  // Load once.
  useEffect(() => {
    let live = true;
    (async () => {
      const key = await mapKey();
      if (!key) { if (live) setOk(false); return; }
      const ol = await sdk();
      if (!live || !ol || !box.current) { if (live) setOk(false); return; }
      try {
        const m = new ol.Map({
          mapType: "neshan", target: box.current, key, poi: false, traffic: false,
          view: new ol.View({ center: ol.proj.fromLonLat([51.389, 35.6892]), zoom: 12 }),
        });
        const src = new ol.source.Vector();
        const vl = new ol.layer.Vector({ source: src });
        m.addLayer(vl);
        m.on("moveend", () => {
          const c = ol.proj.toLonLat(m.getView().getCenter());
          cb.current.onCenter?.({ lat: c[1], lng: c[0] });
        });
        map.current = m; layer.current = src;
        setOk(true);
        // Tiles refused (wrong key, domain not allowed, quota): go back to the drawn map instead of a blank square.
        let bad = 0, good = 0;
        m.getLayers().forEach((l: OL) => {
          const s = l.getSource?.();
          s?.on?.("tileloaderror", () => { bad += 1; if (bad >= 4 && good === 0 && live) setOk(false); });
          s?.on?.("tileloadend", () => { good += 1; });
        });
        // Tiles that never arrive (blocked network, e.g. outside Iran) look like a blank map: after a few seconds with
        // no tile at all, show the drawn map instead (Ava, Dec 17).
        setTimeout(() => { if (good === 0 && live) setOk(false); }, 5000);
      } catch { setOk(false); }
    })();
    return () => { live = false; map.current?.setTarget(undefined); map.current = null; };
  }, []);

  // Draw pins, me, lines, and fit the view whenever they change.
  const sig = JSON.stringify([pins, me, lines, active, center, zoom, pick]);
  useEffect(() => {
    const m = map.current, src = layer.current, ol = (window as unknown as { ol?: OL }).ol;
    if (!ok || !m || !src || !ol) return;
    for (const o of marks.current) m.removeOverlay(o);
    marks.current = [];
    src.clear();
    const at = (p: LL) => ol.proj.fromLonLat([p.lng, p.lat]);
    for (const l of lines) {
      if (l.points.length < 2) continue;
      const f = new ol.Feature(new ol.geom.LineString(l.points.map(at)));
      f.setStyle(new ol.style.Style({ stroke: new ol.style.Stroke({ color: l.color ?? "#1a1714", width: l.width ?? 4, lineDash: l.dashed ? [8, 8] : undefined, lineCap: "round" }) }));
      src.addFeature(f);
    }
    const add = (el: HTMLElement, p: LL, positioning = "bottom-center") => {
      const o = new ol.Overlay({ element: el, position: at(p), positioning, stopEvent: true });
      m.addOverlay(o); marks.current.push(o);
    };
    if (me) {
      const d = document.createElement("span");
      d.className = "block size-4 rounded-full border-2 border-white bg-[#1d4f91] shadow";
      d.title = "شما";
      add(d, me, "center-center");
    }
    pins.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = p.label;
      const on = active === i;
      b.className = cn("demo-pop mb-1 flex max-w-[160px] items-center truncate whitespace-nowrap rounded-full px-2.5 py-1 font-[var(--font-estedad)] text-[12px] font-bold shadow-md",
        on ? "bg-lime text-[#1a1714] ring-2 ring-[#1a1714]" : p.tone === "sand" ? "bg-[#fbf8f3] text-[#1a1714]" : p.tone === "lime" ? "bg-lime text-[#1a1714]" : "bg-[#1a1714] text-[#f7f2ea]");
      b.onclick = () => cb.current.onPin?.(i);
      add(b, p);
    });
    const v = m.getView();
    const all = [...pins, ...(me ? [me] : []), ...lines.flatMap((l) => l.points)];
    if (center) v.animate({ center: at(center), zoom: zoom ?? 15, duration: 600 });
    else if (all.length === 1) v.animate({ center: at(all[0]), zoom: zoom ?? 15, duration: 600 });
    else if (all.length > 1) {
      const ext = ol.extent.boundingExtent(all.map(at));
      v.fit(ext, { padding: [56, 40, 40, 40], maxZoom: 16, duration: 600 });
    }
  }, [ok, sig]); // eslint-disable-line react-hooks/exhaustive-deps -- sig covers the drawn data

  if (ok === false) return <>{fallback}</>;
  return (
    <div className={cn("relative overflow-hidden bg-[#ece3d4]", className)} dir="ltr">
      <div ref={box} className="absolute inset-0" />
      {ok === null && <div className="absolute inset-0">{fallback}</div>}
      {pick && ok && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-full" aria-hidden>
          <svg width="34" height="44" viewBox="0 0 34 44" className="drop-shadow-md"><path d="M17 43C17 43 32 27 32 16A15 15 0 0 0 2 16C2 27 17 43 17 43Z" fill="#1a1714" /><circle cx="17" cy="16" r="6" fill="#c8f560" /></svg>
        </div>
      )}
    </div>
  );
}
