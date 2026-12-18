"use client";
import { useEffect } from "react";

/** In the presentation the landing plays inside the device frame first (Ava, Dec 17). There, `?in=stage&play=x`
 * turns every way into the app into the recorded scenario x instead of the live app. */
export function stageTarget(): string | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(location.search);
  return q.get("in") === "stage" && q.get("play") ? `/jooya/stage/app?play=${encodeURIComponent(q.get("play")!)}` : null;
}

/** Inside the presentation, ask the deck to switch the device to the recorded scenario; alone, just go there. */
export function enterApp(to: string) {
  if (window.parent !== window) window.parent.postMessage({ jooya: "enter" }, window.location.origin);
  else window.location.assign(to);
}

export function StageLinks() {
  useEffect(() => {
    const to = stageTarget();
    if (!to) return;
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (a && a.getAttribute("href")?.startsWith("/jooya/app")) { e.preventDefault(); e.stopPropagation(); enterApp(to); }
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
