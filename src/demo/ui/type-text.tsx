"use client";
import { useEffect, useState } from "react";

/** Types its text in on mount (a person typing, or the assistant writing). Reduced motion shows it at once. */
export function TypeText({ text, speed = 28, onDone, className }: { text: string; speed?: number; onDone?: () => void; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const t = setInterval(() => { i = instant ? text.length : i + 1; setN(i); if (i >= text.length) { clearInterval(t); onDone?.(); } }, instant ? 0 : speed);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per text
  }, [text]);
  return <span className={className}>{text.slice(0, n)}{n < text.length && <span className="demo-caret" aria-hidden />}</span>;
}
