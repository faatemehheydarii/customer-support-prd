"use client";
import { CheckIcon, LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Where a fact came from and how fresh it is. Every price and place in the demos carries one. */
export function SourceChip({ name, when, className }: { name: string; when?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#1a1714]/[0.06] px-2 py-0.5 text-[11px] text-[#665c52]", className)}>
      <span className="size-1.5 rounded-full bg-[#8fbf1f]" aria-hidden />
      {name}{when && <span className="text-[#8a7d6d]">· {when}</span>}
    </span>
  );
}

/** «Searching these services»: each source ticks off in turn. Shows the agent working without machine talk. */
export function SourceScan({ sources, done }: { sources: { name: string; what: string }[]; done: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {sources.map((s, i) => (
        <li key={s.name} className="demo-rise flex items-center gap-2 text-[13px]" style={{ animationDelay: `${i * 140}ms` }}>
          <span className={cn("flex size-5 items-center justify-center rounded-full", done ? "bg-lime text-[#1a1714]" : "bg-[#1a1714]/[0.06]")}>
            {done ? <CheckIcon className="size-3" strokeWidth={3} /> : <LoaderCircleIcon className="size-3 animate-spin" style={{ animationDelay: `${i * 120}ms` }} />}
          </span>
          <b className="font-semibold">{s.name}</b>
          <span className="text-[#665c52]">{s.what}</span>
        </li>
      ))}
    </ul>
  );
}

export const fa = (n: number) => n.toLocaleString("fa-IR");
export const toman = (n: number) => `${fa(n)} تومان`;
export const million = (n: number) => `${(Math.round(n / 100_000) / 10).toLocaleString("fa-IR")} میلیون`;
