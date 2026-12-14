"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpIcon, ImagePlusIcon, MicIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { TypeText } from "./type-text";

// Building blocks shared by the Khaneh-Ara and Jooya demos: a scroller that follows new content, bubbles, the typing
// composer and the «tap here» highlight the presenter's audience can follow.

export function FollowScroll({ children, className, dep }: { children: ReactNode; className?: string; dep: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, content = inner.current;
    if (!el || !content) return;
    const go = () => el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    go();
    const ro = new ResizeObserver(go);
    ro.observe(content);
    return () => ro.disconnect();
  }, [dep]);
  return (
    <div ref={box} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      <div ref={inner}>{children}</div>
    </div>
  );
}

export function UserBubble({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("demo-rise ms-auto w-fit max-w-[85%] rounded-[22px] rounded-ee-md bg-[#1a1714] px-4 py-2.5 text-[15px] leading-7 text-[#f7f2ea]", className)}>{children}</div>;
}
export function BotBubble({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("demo-rise w-fit max-w-[92%] rounded-[22px] rounded-es-md bg-[#fbf8f3] px-4 py-3 text-[15px] leading-7 shadow-[0_1px_0_rgba(26,23,20,.06)]", className)}>{children}</div>;
}

/** The ask: typed into the composer, then sent as a bubble. If the step is already past, it shows sent. */
export function useAsk(text: string, active: boolean, past: boolean) {
  const [typed, setTyped] = useState(false);
  const sent = past || (active && typed);
  return { sent, typing: active && !sent, onTyped: () => setTimeout(() => setTyped(true), 350), text };
}

export function Composer({ typing, text, onTyped, placeholder, tone = "light", voice, onMic }: {
  typing: boolean; text: string; onTyped: () => void; placeholder: string; tone?: "light" | "dark"; voice?: boolean; onMic?: () => void;
}) {
  return (
    <div className={cn("flex items-end gap-2 rounded-[26px] p-1.5 ps-4", tone === "light" ? "bg-[#fbf8f3] shadow-[0_8px_24px_-12px_rgba(26,23,20,.35)] ring-1 ring-[#1a1714]/10" : "bg-[#2a2420] text-[#f7f2ea]")}>
      <span className="min-h-[44px] flex-1 py-2.5 text-[15px] leading-6">
        {typing ? <TypeText text={text} speed={32} onDone={onTyped} /> : <span className="text-[#8a7d6d]">{placeholder}</span>}
      </span>
      <button type="button" aria-label="ارسال عکس" className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><ImagePlusIcon className="size-5" /></button>
      {voice && <button type="button" onClick={onMic} aria-label="جستجوی صوتی" className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><MicIcon className="size-5" /></button>}
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full transition-colors", typing ? "bg-lime text-[#1a1714]" : "bg-[#1a1714]/10 text-[#8a7d6d]")}><ArrowUpIcon className="size-5" /></span>
    </div>
  );
}

/** Marks the control the story taps next; a tap moves the demo on. */
export function Tap({ on, onClick, children, className, label }: { on: boolean; onClick?: () => void; children: ReactNode; className?: string; label?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn("relative transition-transform active:scale-[.98]", on && "demo-tap", className)}>
      {children}
    </button>
  );
}

export function Dots() {
  return <span className="inline-flex gap-1" aria-hidden>{[0, 1, 2].map((d) => <span key={d} className="typing-dot size-1.5 rounded-full bg-[#1a1714]/60" style={{ animationDelay: `${d * 150}ms` }} />)}</span>;
}
