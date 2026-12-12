"use client";
import { useEffect, useState } from "react";

// Honest «thinking» state: only steps every answer really takes (read the message, check partner-store data).
const STEPS = ["پیامتان را می‌خوانم", "اطلاعات فروشگاه‌های همکار را بررسی می‌کنم", "پاسخ را آماده می‌کنم"];

export function Thinking() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, STEPS.length - 1)), 1400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex justify-end" role="status">
      <div className="flex items-center gap-3 rounded-3xl rounded-ee-md bg-card px-5 py-3 text-body text-muted-foreground shadow-sm">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-foreground/70" style={{ animationDelay: `${d * 150}ms` }} />)}
        </span>
        <span key={i} className="rise-in">{STEPS[i]}…</span>
      </div>
    </div>
  );
}
