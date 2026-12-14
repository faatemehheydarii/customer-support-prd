"use client";
import { forwardRef, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Device } from "./types";

// Device mockups for the presenter and the landing (Ava, Dec 14). The page inside runs in an iframe at the device's
// real viewport size, so its own responsive rules apply; the frame is then scaled to fit the space it is given.
export const SIZES: Record<Device, { w: number; h: number; pad: number; radius: number; screenRadius: number }> = {
  mobile: { w: 402, h: 874, pad: 13, radius: 64, screenRadius: 52 }, // iPhone 17 (6.3", 402×874 pt)
  tablet: { w: 1180, h: 820, pad: 20, radius: 40, screenRadius: 22 }, // iPad Air 11" landscape
  desktop: { w: 1440, h: 860, pad: 0, radius: 14, screenRadius: 0 }, // browser window
};
const STATUS = 50; // iPhone status bar height (pt)
const CHROME = 44; // browser title bar

type Props = { device: Device; src: string; title: string; url?: string; dark?: boolean; className?: string; maxScale?: number; onLoad?: () => void };

export const DeviceFrame = forwardRef<HTMLIFrameElement, Props>(function DeviceFrame({ device, src, title, url, dark, className, maxScale = 1, onLoad }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const s = SIZES[device];
  const outerW = s.w + s.pad * 2;
  const outerH = s.h + s.pad * 2 + (device === "desktop" ? CHROME : 0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(maxScale, el.clientWidth / outerW, el.clientHeight / outerH));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [outerW, outerH, maxScale]);

  return (
    <div ref={box} className={cn("relative flex h-full w-full items-center justify-center", className)}>
      <div style={{ width: outerW * scale, height: outerH * scale }} className="relative shrink-0">
        <div
          style={{ width: outerW, height: outerH, transform: `scale(${scale})`, transformOrigin: "top left", borderRadius: s.radius }}
          className={cn(
            "absolute left-0 top-0 overflow-hidden",
            device === "desktop" ? "bg-[#2a2420] shadow-[0_40px_90px_-30px_rgba(26,23,20,.55)] ring-1 ring-black/10" : "bg-[#141110] shadow-[0_50px_100px_-35px_rgba(26,23,20,.6),inset_0_0_0_2px_#3a332d,inset_0_0_0_5px_#0c0a09]",
          )}
        >
          {device === "desktop" && (
            <div dir="ltr" style={{ height: CHROME }} className="flex items-center gap-2 bg-[#2a2420] px-4">
              <span className="size-3 rounded-full bg-[#ff5f57]" /><span className="size-3 rounded-full bg-[#febc2e]" /><span className="size-3 rounded-full bg-[#28c840]" />
              <span className="mx-auto flex h-7 w-[440px] items-center justify-center rounded-lg bg-[#3a332d] font-sans text-[13px] text-[#d9ccb8]">🔒 {url ?? "khaneh-ara.ir"}</span>
            </div>
          )}
          <div
            style={{ position: "absolute", left: s.pad, top: s.pad + (device === "desktop" ? CHROME : 0), width: s.w, height: s.h, borderRadius: s.screenRadius }}
            className={cn("overflow-hidden", dark ? "bg-[#1a1714]" : "bg-[#f3ede3]")}
          >
            {device === "mobile" && (
              <div dir="ltr" style={{ height: STATUS }} className={cn("relative flex items-center justify-between px-9 pt-1 font-sans text-[16px] font-semibold", dark ? "text-white" : "text-[#1a1714]")}>
                <span>9:41</span>
                <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
                <span className="flex items-center gap-1.5">
                  <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden><g fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></g></svg>
                  <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" /><rect x="24" y="4" width="1.6" height="4" rx=".8" fill="currentColor" opacity=".45" /></svg>
                </span>
              </div>
            )}
            {device === "tablet" && <span className="absolute left-1/2 top-[6px] z-10 size-[7px] -translate-x-1/2 rounded-full bg-[#0c0a09]" aria-hidden />}
            <iframe
              ref={ref}
              src={src}
              title={title}
              onLoad={onLoad}
              style={{ width: s.w, height: s.h - (device === "mobile" ? STATUS : 0), border: 0, display: "block" }}
              className="bg-transparent"
            />
            {device === "mobile" && <span className={cn("pointer-events-none absolute bottom-2 left-1/2 h-[5px] w-[140px] -translate-x-1/2 rounded-full", dark ? "bg-white/80" : "bg-[#1a1714]/80")} aria-hidden />}
          </div>
        </div>
      </div>
    </div>
  );
});
