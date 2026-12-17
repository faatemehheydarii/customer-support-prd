"use client";
import { useEffect, useState } from "react";

// The hero film is a pure function of time: every position, zoom and reveal is computed from one clock, so the
// same frame can be drawn live, paused for reduced motion, or stepped frame by frame to record a video.

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** 0→1 between a and b, eased. */
export const p = (u: number, a: number, b: number, f = ease) => f(clamp((u - a) / (b - a)));
/** Piecewise interpolation of several values through keyframes [t, ...values]. */
export function kf(u: number, frames: number[][]): number[] {
  if (u <= frames[0][0]) return frames[0].slice(1);
  for (let i = 1; i < frames.length; i++) {
    const [t1, ...v1] = frames[i];
    const [t0, ...v0] = frames[i - 1];
    if (u <= t1) { const k = ease(clamp((u - t0) / (t1 - t0))); return v0.map((v, j) => v + (v1[j] - v) * k); }
  }
  return frames[frames.length - 1].slice(1);
}
/** A point on a cubic curve from a to b that leaves and arrives horizontally. */
export function curve(a: [number, number], b: [number, number], k: number): [number, number] {
  const mx = (a[0] + b[0]) / 2;
  const c1: [number, number] = [mx, a[1]], c2: [number, number] = [mx, b[1]];
  const q = 1 - k;
  return [q * q * q * a[0] + 3 * q * q * k * c1[0] + 3 * q * k * k * c2[0] + k * k * k * b[0], q * q * q * a[1] + 3 * q * q * k * c1[1] + 3 * q * k * k * c2[1] + k * k * k * b[1]];
}
export const curvePath = (a: [number, number], b: [number, number]) => { const mx = (a[0] + b[0]) / 2; return `M${a[0]},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`; };

declare global { interface Window { __jfManual?: boolean; __jfT?: number } }

/** The film clock in ms. Live: from requestAnimationFrame. Recording: window.__jfT, advanced by the recorder. */
export function useFilmTime(loop: number, still: number | null, running: boolean) {
  const [t, setT] = useState(still ?? 0);
  useEffect(() => {
    if (still !== null) return;
    let raf = 0, last = performance.now(), acc = 0;
    const tick = (now: number) => {
      if (window.__jfManual) setT(window.__jfT ?? 0);
      else { if (running) acc = (acc + (now - last)) % loop; setT(acc); }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loop, still, running]);
  return still ?? t;
}
