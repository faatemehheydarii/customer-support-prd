"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * A sideways story (Ava, Dec 17): on wide screens the section pins while the page scrolls, and the row of panels
 * slides across with a thin progress line. On phones, tablets and with reduced motion it is a plain row you swipe
 * (scroll snap) — no scroll-jacking where it would get in the way.
 */
export function HScroll({ children, label, head }: { children: ReactNode; label: string; head?: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let raf = 0;
    const paint = () => {
      raf = 0;
      const w = wrap.current, t = track.current;
      if (!w || !t) return;
      if (!mq.matches) { t.style.transform = ""; return; }
      const r = w.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, w.offsetHeight - window.innerHeight)));
      const max = Math.max(0, t.scrollWidth - (t.parentElement?.clientWidth ?? 0));
      t.style.transform = `translate3d(${p * max}px,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    mq.addEventListener("change", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); mq.removeEventListener("change", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={wrap} className="relative motion-safe:lg:h-[260vh]">
      <div className="motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:flex motion-safe:lg:h-dvh motion-safe:lg:flex-col motion-safe:lg:justify-center">
        {head}
        <div className="overflow-x-auto [scrollbar-width:none] motion-safe:lg:overflow-hidden" aria-label={label}>
          <div ref={track} className="flex w-max snap-x snap-mandatory gap-4 px-6 pb-2 will-change-transform sm:px-10 lg:px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">{children}</div>
        </div>
        <span aria-hidden className="mx-auto mt-6 hidden h-[3px] w-[min(72rem,calc(100vw-5rem))] overflow-hidden rounded-full bg-[#1a1714]/10 motion-safe:lg:block"><span ref={bar} className="block h-full origin-right scale-x-0 bg-[#1a1714]" /></span>
      </div>
    </div>
  );
}
