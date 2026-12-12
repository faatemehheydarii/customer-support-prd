"use client";
import { Button } from "@/components/ui/button";
import { T } from "./texts";

// Topic chips just above the composer, as support widgets usually place them (Ava, Dec 12; was under the header, DEC-350).
// Tapping sends the chip text as a customer message. Scrolls sideways on narrow screens.
export function QuickTopics({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  return (
    <nav aria-label="پرسش‌های پیشنهادی" className="flex gap-2 overflow-x-auto px-5 pb-1 pt-2 [mask-image:linear-gradient(to_left,transparent,black_20px,black_calc(100%-20px),transparent)] [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">
      {T.starters.map((o) => (
        <Button key={o} size="sm" variant="outline" className="h-9 shrink-0 rounded-full border-foreground/15 bg-card" disabled={disabled} onClick={() => onSend(o)}>
          {o}
        </Button>
      ))}
    </nav>
  );
}
