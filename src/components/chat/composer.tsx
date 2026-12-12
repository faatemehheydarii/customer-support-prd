"use client";
import { useRef, useState } from "react";
import { ImagePlusIcon, SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNumber } from "@/lib/format";
import { T } from "./texts";

const MAX = 1000; // A-14
const COUNTER_FROM = 900;

// Grows to 4 lines; the scrollbar appears only after that (DEC-306).
// R3 composer (PRD-05a): desktop Enter = send, Shift+Enter = newline; mobile Enter = newline (DEC-295).
export function Composer({ onSend, onImage, sendDisabled }: { onSend: (text: string) => void; onImage?: (file: File) => void; sendDisabled: boolean }) {
  const [text, setText] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const tooLong = text.length > MAX;
  const empty = text.trim().length === 0;
  const canSend = !empty && !tooLong && !sendDisabled;

  function submit() {
    if (!canSend) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <div className="px-5 pb-5 pt-2 sm:px-8">
      <div className="rounded-[28px] bg-card p-1.5 shadow-md ring-1 ring-foreground/5">
      {/* Equal 6px inset on all sides; both round buttons 44px with 20px icons so they match (Ava, Dec 12). */}
      <div className="flex items-end gap-1">
        {onImage && (
          <>
            <input
              ref={file}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onImage(f);
                e.target.value = "";
              }}
            />
            <Button size="icon" variant="ghost" className="size-11 shrink-0 rounded-full text-muted-foreground hover:text-foreground [&_svg]:size-5" disabled={sendDisabled} onClick={() => file.current?.click()} aria-label="فرستادن تصویر" title="فرستادن تصویر (اختیاری؛ پس از ۲۴ ساعت پاک می‌شود)">
              <ImagePlusIcon strokeWidth={2} />
            </Button>
          </>
        )}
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
          className="max-h-[134px] min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-body-lg leading-6 outline-none field-sizing-content aria-invalid:text-destructive"
        />
        <Button size="icon" onClick={submit} disabled={!canSend} aria-label={T.send} className="size-11 shrink-0 rounded-full [&_svg]:size-5 disabled:bg-secondary disabled:text-foreground/50 disabled:opacity-100">
          <SendIcon className="-scale-x-100" strokeWidth={2} />
        </Button>
      </div>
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
