"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpIcon, ImageIcon, MicIcon, PauseIcon, XIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";

export type Outgoing = { text: string; image?: string };

/**
 * Jooya's one composer, the same on the empty screen and inside a conversation (Ava, Dec 14): a text box that grows
 * with the message, voice (the browser's own Persian speech-to-text, editable before sending) and a photo.
 */
export function JooyaComposer({ onSend, busy, placeholder = "هر چی لازم داری بپرس…", autoFocus, lead, ghost }: { onSend: (m: Outgoing) => void; busy?: boolean; placeholder?: string; autoFocus?: boolean; lead?: ReactNode; ghost?: string | null }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | undefined>();
  const [rec, setRec] = useState<"off" | "on" | "none">("off");
  const box = useRef<HTMLTextAreaElement>(null);
  type SR = { lang: string; interimResults: boolean; continuous: boolean; onresult: (e: { resultIndex: number; results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void; onerror: (e: { error?: string }) => void; onend: () => void; start: () => void; stop: () => void };
  const recog = useRef<SR | null>(null);
  const want = useRef(false);
  const said = useRef("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { const el = box.current; if (!el) return; el.style.height = "0px"; el.style.height = `${Math.min(el.scrollHeight, 168)}px`; }, [text, ghost]);
  const send = () => { const t = text.trim(); if ((!t && !image) || busy) return; if (want.current) { want.current = false; recog.current?.stop(); setRec("off"); } onSend({ text: t, image }); setText(""); setImage(undefined); };

  const pick = (f: File) => {
    // Shrink before sending: the longest side at most 1024 px, JPEG.
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      setImage(c.toDataURL("image/jpeg", 0.82));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };

  // Voice (Ava, Dec 17): one tap starts listening and it keeps listening through pauses until you tap again (pause icon).
  // The browser ends a session after silence on its own, so it is restarted quietly while listening is on.
  useEffect(() => () => { want.current = false; recog.current?.stop(); }, []);
  const stopListening = () => { want.current = false; recog.current?.stop(); recog.current = null; setRec("off"); box.current?.focus(); };
  const listen = () => {
    if (rec === "on") { stopListening(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) { setRec("none"); setTimeout(() => setRec("off"), 3500); return; }
    said.current = text ? `${text} ` : "";
    want.current = true;
    // Each session's text is rebuilt from ALL of its results every time (never appended), so a result the browser
    // repeats is not written twice; Android Chrome also re-sends the whole sentence so far as a new result, which is
    // folded into the previous one (Saeed, Dec 17: the same words came out several times).
    const android = /Android/i.test(navigator.userAgent);
    const begin = () => {
      try {
        const r = new Ctor(); r.lang = "fa-IR"; r.interimResults = true; r.continuous = !android;
        let session = "";
        r.onresult = (e) => {
          const finals: string[] = [];
          let live = "";
          for (let i = 0; i < e.results.length; i++) {
            const t = e.results[i][0].transcript.trim();
            if (!t) continue;
            if (!e.results[i].isFinal) { live = t; continue; }
            const prev = finals[finals.length - 1];
            if (prev && (t.startsWith(prev) || prev.startsWith(t))) finals[finals.length - 1] = t.length >= prev.length ? t : prev;
            else if (!finals.includes(t)) finals.push(t);
          }
          session = finals.join(" ");
          const tail = live && !session.endsWith(live) ? (live.startsWith(session) ? live.slice(session.length) : ` ${live}`) : "";
          setText(`${said.current}${session}${tail}`.replace(/\s+/g, " ").trimStart());
        };
        r.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { want.current = false; setRec("off"); } };
        r.onend = () => { if (session) said.current += `${session} `; session = ""; if (want.current) begin(); else setRec("off"); };
        recog.current = r; r.start();
      } catch { want.current = false; setRec("off"); }
    };
    setRec("on"); begin();
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex flex-col gap-2 rounded-[28px] bg-[#fbf8f3] p-2 shadow-[0_12px_32px_-16px_rgba(26,23,20,.4)] ring-1 ring-[#1a1714]/10">
      {image && (
        <span className="ms-2 mt-1 flex w-fit items-center gap-2 rounded-2xl bg-[#f3ede3] p-1.5 pe-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
          <img src={image} alt="عکس انتخاب‌شده" className="size-14 rounded-xl object-cover" />
          <button type="button" onClick={() => setImage(undefined)} aria-label="حذف عکس" className="flex size-7 items-center justify-center rounded-full hover:bg-[#1a1714]/10"><XIcon className="size-4" /></button>
        </span>
      )}
      <div className="flex flex-col">
        <textarea
          ref={box} value={ghost ?? text} readOnly={ghost != null} rows={1} autoFocus={autoFocus} aria-label="پیام"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
          placeholder={rec === "on" ? "در حال شنیدن… حرف بزنید؛ برای توقف دکمه‌ی قرمز را بزنید" : rec === "none" ? "این مرورگر تشخیص گفتار ندارد؛ لطفاً تایپ کنید" : placeholder}
          className="max-h-[168px] min-h-[46px] w-full resize-none bg-transparent px-3 pb-1 pt-3 text-[15px] leading-6 outline-none placeholder:text-[#8a7d6d]"
        />
        <div className="flex items-center gap-1">
        {/* the area the answer is for, inside the box like the other tools (Ava, Dec 16) */}
        <span className="flex min-w-0 flex-1 items-center">{lead}</span>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
        <button type="button" onClick={() => file.current?.click()} aria-label="ارسال عکس" title="ارسال عکس" className="flex size-11 shrink-0 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><ImageIcon className="size-5" /></button>
        <button type="button" onClick={listen} aria-label={rec === "on" ? "توقف ضبط صدا" : "گفتن با صدا"} aria-pressed={rec === "on"} title={rec === "on" ? "توقف ضبط" : "گفتن با صدا"} className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", rec === "on" ? "bg-[#b42318] text-white" : "text-[#665c52] hover:bg-[#1a1714]/5")}>{rec === "on" ? <PauseIcon className="size-5" strokeWidth={2} /> : <MicIcon className="size-5" />}</button>
        <button type="submit" disabled={busy || (!text.trim() && !image)} aria-label="ارسال" className={cn("flex size-11 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-40", text.trim() || image || ghost ? "bg-lime text-[#1a1714]" : "bg-[#1a1714] text-[#f7f2ea]")}><ArrowUpIcon className="size-5" /></button>
        </div>
      </div>
    </form>
  );
}
