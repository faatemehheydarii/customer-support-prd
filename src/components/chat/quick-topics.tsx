"use client";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { T } from "./texts";

// Topic chips just above the composer, as support widgets usually place them (Ava, Dec 12; was under the header, DEC-350).
// Tapping sends the chip text as a customer message. Scrolls sideways on narrow screens: by touch, by the mouse wheel
// (vertical wheel turns into sideways scroll) and by dragging with the mouse (Ava, Dec 14: it did not scroll with a mouse).
export function QuickTopics({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const dragged = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft -= e.deltaY; // RTL: wheel down moves toward the end of the row
    };
    let startX = 0, startLeft = 0, down = false;
    const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; down = true; dragged.current = false; startX = e.clientX; startLeft = el.scrollLeft; };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) dragged.current = true;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => { down = false; };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);
  return (
    <nav ref={ref} aria-label="پرسش‌های پیشنهادی" className="flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-5 pb-1 pt-2 [mask-image:linear-gradient(to_left,transparent,black_20px,black_calc(100%-20px),transparent)] [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
      {T.starters.map((o) => (
        <Button key={o} size="sm" variant="outline" className="h-9 shrink-0 rounded-full border-foreground/15 bg-card" disabled={disabled}
          onClick={() => { if (dragged.current) { dragged.current = false; return; } onSend(o); }}>
          {o}
        </Button>
      ))}
    </nav>
  );
}
