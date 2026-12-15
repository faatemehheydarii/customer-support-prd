"use client";
import type { Answer } from "@/server/jooya/agent";
import { FormCard, ListingCard, Results } from "@/demo/jooya/live";

/** Selling one's appliance inside Khaneh-Ara: the same form, market price and ready ad as Jooya (Ava, Dec 15). */
export function JooyaBlock({ answer, active, onSay }: { answer: Answer; active: boolean; onSay: (text: string) => void }) {
  return (
    <div className="flex flex-col gap-3 whitespace-normal">
      {answer.chips.length > 0 && <span className="flex flex-wrap gap-1.5">{answer.chips.map((c) => <span key={c} className="rounded-full bg-lime px-2.5 py-1 text-[12px] font-semibold">{c}</span>)}</span>}
      {answer.kind === "form" && <FormCard a={answer} active={active} onSubmit={onSay} />}
      {answer.kind === "results" && <Results a={answer} onPick={() => {}} />}
      {answer.kind === "listing" && <ListingCard a={answer} />}
      {active && "next" in answer && answer.next.length > 0 && (
        <span className="flex flex-wrap gap-1.5">{answer.next.map((n) => <button key={n} type="button" onClick={() => onSay(n)} className="rounded-full border border-foreground/15 bg-card px-3 py-1.5 text-[13px] hover:bg-secondary">{n}</button>)}</span>
      )}
    </div>
  );
}
