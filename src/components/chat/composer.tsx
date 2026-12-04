"use client";
import { useState } from "react";
import { SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNumber } from "@/lib/format";
import { T } from "./texts";

const MAX = 1000; // A-14
const COUNTER_FROM = 900;

// Grows to 4 lines; the scrollbar appears only after that (DEC-306).
// R3 composer (PRD-05a): desktop Enter = send, Shift+Enter = newline; mobile Enter = newline (DEC-295).
export function Composer({ onSend, sendDisabled }: { onSend: (text: string) => void; sendDisabled: boolean }) {
  const [text, setText] = useState("");
  const tooLong = text.length > MAX;
  const empty = text.trim().length === 0;
  const canSend = !empty && !tooLong && !sendDisabled;

  function submit() {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <div className="border-t bg-card px-4 py-3">
      <div className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
            if (e.key === "Enter" && !e.shiftKey && !coarse) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder={T.placeholder}
          aria-label={T.placeholder}
          aria-invalid={tooLong}
          className="max-h-[134px] min-h-11 flex-1 resize-none rounded-md border border-input bg-background px-4 py-2.5 text-body-lg field-sizing-content aria-invalid:border-destructive"
        />
        <Button size="icon" onClick={submit} disabled={!canSend} aria-label={T.send}>
          <SendIcon className="-scale-x-100" />
        </Button>
      </div>
      {(text.length >= COUNTER_FROM || tooLong) && (
        <div className="mt-1 flex justify-between gap-2 text-caption">
          <span className="text-destructive">{tooLong ? T.tooLong : ""}</span>
          <span className={tooLong ? "text-destructive" : "text-muted-foreground"}>
            {faNumber(text.length)} از {faNumber(MAX)}
          </span>
        </div>
      )}
    </div>
  );
}
