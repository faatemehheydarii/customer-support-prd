"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpIcon, ImageIcon, MicIcon } from "@/components/icons/jooya-icons";

const CHIPS = ["فست‌فود نزدیک من", "سفر شمال آخر هفته", "کت‌وشلوار رسمی", "مسیر مترو تا تجریش", "فال حافظ"];
const SHOP_CHIPS = ["کفش پیاده‌روی زنانه تا ۵ میلیون", "یخچالم را چند بفروشم؟", "کافه‌ی آرام نزدیک ونک", "هدیه‌ی تولد تا ۲ میلیون"];

/** The hero search: sends the words to the app, which plays a matching sample or searches live. */
export function JooyaSearch({ chips = "all", dark = false }: { chips?: "all" | "shop"; dark?: boolean } = {}) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const go = (v: string) => { if (v.trim()) router.push(`/jooya/app?q=${encodeURIComponent(v.trim())}`); };
  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={(e) => { e.preventDefault(); go(q); }} className="flex items-center gap-1.5 rounded-[28px] bg-[#fbf8f3] p-2 ps-5 shadow-[0_16px_40px_-20px_rgba(26,23,20,.45)] ring-1 ring-[#1a1714]/10">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={chips === "shop" ? "مثلاً: کفش پیاده‌روی زنانه تا ۵ میلیون" : "مثلاً: پیتزا تا ۴۰۰ هزار نزدیک ونک"} aria-label="جستجو در جویا" className="min-w-0 flex-1 bg-transparent py-3 text-[16px] outline-none placeholder:text-[#8a7d6d]" />
        <button type="button" onClick={() => router.push("/jooya/app")} aria-label="جستجو با عکس" className="flex size-11 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><ImageIcon className="size-5" /></button>
        <button type="button" onClick={() => router.push("/jooya/app")} aria-label="جستجوی صوتی" className="flex size-11 items-center justify-center rounded-full text-[#665c52] hover:bg-[#1a1714]/5"><MicIcon className="size-5" /></button>
        <button type="submit" aria-label="جستجو" className="flex size-12 items-center justify-center rounded-full bg-lime"><ArrowUpIcon className="size-5" /></button>
      </form>
      <div className="flex flex-wrap gap-2">{(chips === "shop" ? SHOP_CHIPS : CHIPS).map((c) => <button key={c} type="button" onClick={() => go(c)} className={dark ? "rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] text-[#f7f2ea] hover:bg-white/15" : "rounded-full bg-[#1a1714]/[0.06] px-3.5 py-1.5 text-[13px] hover:bg-[#1a1714]/10"}>{c}</button>)}</div>
    </div>
  );
}
