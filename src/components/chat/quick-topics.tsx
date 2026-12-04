"use client";
import { Button } from "@/components/ui/button";
import { T } from "./texts";

// Fixed bar of topic chips under the header, always visible (DEC-350, replaces DEC-271).
// Tapping sends the chip text as a customer message. Scrolls sideways on narrow screens.
export function QuickTopics({ onSend, disabled }: { onSend: (text: string) => void; disabled: boolean }) {
  return (
    <nav aria-label="پرسش‌های پیشنهادی" className="flex gap-2 overflow-x-auto border-b bg-card px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {T.starters.map((o) => (
        <Button key={o} size="sm" variant="outline" className="shrink-0 rounded-full" disabled={disabled} onClick={() => onSend(o)}>
          {o}
        </Button>
      ))}
    </nav>
  );
}
