"use client";
import { useRef, useState } from "react";
import { ImagePlusIcon, MicIcon, SendIcon } from "lucide-react";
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
  const [rec, setRec] = useState<"off" | "on" | "none">("off");
  // Voice (Ava, Dec 15): Persian speech fills the box; the person can fix it before sending.
  const listen = () => {
    type SR = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void; onerror: () => void; onend: () => void; start: () => void };
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) { setRec("none"); setTimeout(() => setRec("off"), 3500); return; }
    try {
      const r = new Ctor(); r.lang = "fa-IR"; r.interimResults = true;
      const before = text ? `${text} ` : "";
      r.onresult = (e) => setText(before + Array.from(e.results).map((x) => x[0].transcript).join(""));
      r.onerror = () => setRec("off"); r.onend = () => setRec("off");
      setRec("on"); r.start();
    } catch { setRec("off"); }
  };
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
        <Button size="icon" variant="ghost" onClick={listen} disabled={sendDisabled || rec === "on"} aria-label="گفتن با صدا" title="گفتن با صدا" className={`size-11 shrink-0 rounded-full [&_svg]:size-5 ${rec === "on" ? "animate-pulse bg-primary/15 text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <MicIcon strokeWidth={2} />
        </Button>
        <Button size="icon" onClick={submit} disabled={!canSend} aria-label={T.send} className="size-11 shrink-0 rounded-full [&_svg]:size-5 disabled:bg-secondary disabled:text-foreground/50 disabled:opacity-100">
          <SendIcon className="-scale-x-100" strokeWidth={2} />
        </Button>
      </div>
      </div>
      {rec !== "off" && <div className="mt-1 text-caption text-muted-foreground">{rec === "on" ? "دارم گوش می‌دهم… بعد از تمام شدن، متن را ببینید و بفرستید." : "این مرورگر تشخیص گفتار ندارد. با کروم امتحان کنید."}</div>}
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
