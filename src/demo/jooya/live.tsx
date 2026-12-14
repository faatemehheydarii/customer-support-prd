"use client";
import { useEffect, useState } from "react";
import { AlertCircleIcon, ExternalLinkIcon, RadioIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { fa, SourceChip, SourceScan } from "../ui/bits";
import { BotBubble, FollowScroll, UserBubble } from "../ui/chat";
import { JOOYA_SCENARIOS } from "./data";

type Live = { items: { title: string; price: number | null; source: string; url: string; image?: string; shops?: number }[]; sources: { name: string; ok: boolean; ms: number; error?: string }[]; at: string };

/** «زنده»: a real read-only lookup through the server. If the services do not answer, it says so and offers the demos. */
export function LiveThread({ query, area, onScenario, onAsk }: { query: string; area: string; onScenario: (id: string) => void; onAsk: (q: string) => void }) {
  const [res, setRes] = useState<Live | null>(null);
  const [err, setErr] = useState(false);
  const [text, setText] = useState("");
  useEffect(() => {
    let off = false;
    fetch(`/api/jooya/live?q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: Live) => { if (!off) setRes(j); })
      .catch(() => { if (!off) setErr(true); });
    return () => { off = true; };
  }, [query]);
  const failed = err || (res && res.items.length === 0);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <FollowScroll dep={`${query}-${!!res}-${err}`} className="px-4 md:px-8">
        <div className="mx-auto flex max-w-[1000px] flex-col gap-4 pb-6 pt-2">
          <UserBubble>{query}</UserBubble>
          <BotBubble className="w-full max-w-[600px]">
            <span className="mb-2 flex items-center gap-2 text-[13px] text-[#665c52]"><RadioIcon className="size-4 text-[#b42318]" />جستجوی زنده · {area}</span>
            <SourceScan sources={[{ name: "دیجی‌کالا", what: "جستجوی کالا" }, { name: "ترب", what: "قیمت فروشگاه‌ها" }]} done={!!res || err} />
          </BotBubble>
          {res && res.items.length > 0 && (
            <>
              <BotBubble>{fa(res.items.length)} نتیجه‌ی زنده. قیمت‌ها همین الان از خود سرویس‌ها خوانده شد.</BotBubble>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {res.items.map((it, i) => (
                  <li key={`${it.url}-${i}`} className="demo-rise" style={{ animationDelay: `${i * 70}ms` }}>
                    <a href={it.url} target="_blank" rel="noreferrer" className="flex gap-3 rounded-[22px] bg-[#fbf8f3] p-2.5 shadow-sm hover:ring-1 hover:ring-[#1a1714]/20">
                      {/* eslint-disable-next-line @next/next/no-img-element -- live image from the service */}
                      {it.image ? <img src={it.image} alt="" className="size-20 shrink-0 rounded-2xl bg-white object-contain" /> : <span className="size-20 shrink-0 rounded-2xl bg-[#e7dccb]" />}
                      <span className="flex min-w-0 flex-col gap-1"><b className="line-clamp-2 text-[13px] leading-6">{it.title}</b><b className="text-[14px]">{it.price ? `${fa(it.price)} تومان` : "قیمت ندارد"}</b><span className="flex items-center gap-1"><SourceChip name={it.source} when="همین حالا" />{it.shops ? <span className="text-[11px] text-[#665c52]">{fa(it.shops)} فروشگاه</span> : null}<ExternalLinkIcon className="size-3 text-[#8a7d6d]" /></span></span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          {failed && (
            <BotBubble className="w-full max-w-[600px]">
              <span className="mb-2 flex items-center gap-2 font-bold"><AlertCircleIcon className="size-4" />اتصال زنده الان جواب نداد</span>
              <span className="block text-[14px] leading-7 text-[#665c52]">
                {res?.sources.map((s) => `${s.name}: ${s.ok ? "بدون نتیجه" : "در دسترس نبود"}`).join(" · ") || "سرویس‌ها در دسترس نبودند."} این سرویس‌ها فقط از اینترنت ایران جواب می‌دهند. یکی از نمونه‌های آماده را ببینید:
              </span>
              <span className="mt-2 flex flex-wrap gap-1.5">{JOOYA_SCENARIOS.slice(0, 4).map((s) => <button key={s.id} type="button" onClick={() => onScenario(s.id)} className="rounded-full bg-[#1a1714] px-3 py-1.5 text-[12px] text-[#f7f2ea]">{s.title}</button>)}</span>
            </BotBubble>
          )}
        </div>
      </FollowScroll>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAsk(text.trim()); }} className="mx-auto mb-4 flex w-[calc(100%-1.5rem)] max-w-[820px] items-center gap-2 rounded-[28px] bg-[#fbf8f3] p-2 ps-4 shadow-[0_12px_32px_-16px_rgba(26,23,20,.4)] ring-1 ring-[#1a1714]/10">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="جستجوی زنده‌ی بعدی…" aria-label="جستجو" className="flex-1 bg-transparent py-2.5 text-[15px] outline-none" />
        <button type="submit" className={cn("rounded-full px-4 py-2.5 text-[14px] font-bold", text ? "bg-lime" : "bg-[#1a1714] text-[#f7f2ea]")}>بپرس</button>
      </form>
    </div>
  );
}
