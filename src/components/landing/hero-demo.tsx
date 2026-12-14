"use client";
import { useEffect, useState } from "react";
import { CheckIcon, HeadsetIcon, PackageIcon, SparklesIcon, StoreIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandingStory } from "@/server/shop/public";

// Hero: the assistant at work. Three short scenes play in turn — choose, package, support (Ava, Dec 14).
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون`;
const SCENES = [
  { key: "choose", tab: "انتخاب", icon: SparklesIcon },
  { key: "bundle", tab: "پکیج", icon: PackageIcon },
  { key: "support", tab: "پشتیبانی", icon: HeadsetIcon },
] as const;

export function HeroDemo({ story }: { story: LandingStory }) {
  const scenes = SCENES.filter((s) => (s.key === "choose" ? story.fridges.length : s.key === "bundle" ? story.bundle.items.length : story.support));
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState(0); // 0 ask, 1 thinking, 2 answer
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 900);
    const t2 = setTimeout(() => setPhase(2), 2100);
    const t3 = setTimeout(() => { setPhase(0); setI((x) => (x + 1) % scenes.length); }, 8000);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [i, scenes.length]);
  const scene = scenes[i]?.key;
  if (!scene) return null;

  const ask = scene === "choose" ? "یه یخچال تا ۶۰ میلیون می‌خوام، جاش ۷۰ سانته"
    : scene === "bundle" ? `برای آشپزخانه خانه اولم یخچال، اجاق، مایکروویو و کتری می‌خوام؛ کل بودجه‌ام ${million(story.bundle.budget)}`
    : story.support!.question;
  const thinking = scene === "choose" ? ["یخچال", "تا ۶۰ میلیون", "عرض تا ۷۰"]
    : scene === "bundle" ? ["۴ وسیله", `بودجه کل ${million(story.bundle.budget)}`, "از چند فروشگاه"]
    : [story.support!.model, "راهنمای همین دستگاه"];

  return (
    <div className="relative w-full max-w-[420px] justify-self-center lg:justify-self-end">
      <div className="mb-3 flex justify-center gap-1.5" role="tablist" aria-label="نمونه کار دستیار">
        {scenes.map((s, k) => (
          <button key={s.key} type="button" role="tab" aria-selected={k === i} onClick={() => { setPhase(0); setI(k); }}
            className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-caption transition-colors [&_svg]:size-3.5", k === i ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground")}>
            <s.icon aria-hidden />{s.tab}
          </button>
        ))}
      </div>
      <div className="flex min-h-[470px] flex-col gap-3 rounded-[32px] bg-card/80 p-4 shadow-lg ring-1 ring-foreground/5 backdrop-blur" aria-live="polite">
        <div key={`ask-${i}`} className="rise-in ms-auto w-fit max-w-[88%] rounded-3xl rounded-ee-md bg-foreground px-4 py-2.5 text-body text-background">{ask}</div>
        {phase >= 1 && (
          <div key={`think-${i}`} className="rise-in flex flex-wrap items-center gap-1.5 text-caption text-muted-foreground">
            {phase === 1 ? <span className="inline-flex gap-1 px-1 text-foreground"><span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" /></span> : <CheckIcon className="size-3.5 text-lime-deep" aria-hidden />}
            فهمیدم:
            {thinking.map((t) => <span key={t} className="rounded-full bg-lime/60 px-2.5 py-0.5 text-foreground">{t}</span>)}
          </div>
        )}
        {phase === 2 && scene === "choose" && (
          <ul key={`a-${i}`} className="stagger flex flex-col gap-2">
            {story.fridges.map((p, k) => (
              <li key={p.name} style={{ ["--d" as string]: k }} className="flex items-center gap-3 rounded-2xl bg-background p-2.5">
                <Thumb src={p.imageUrl} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-label font-bold">{p.name}</span>
                  <span className="flex items-center gap-1 text-caption text-muted-foreground"><StoreIcon className="size-3.5" aria-hidden />ارزان‌ترین از {new Intl.NumberFormat("fa-IR").format(p.stores)} فروشگاه</span>
                </span>
                <span className="shrink-0 text-label font-bold">{p.price ? million(p.price) : ""}</span>
              </li>
            ))}
            <li style={{ ["--d" as string]: 3 }} className="flex flex-wrap gap-1.5 pt-1 text-caption">
              {["۳ پیشنهاد دیگر", "ارزان‌تر", "مقایسه"].map((x) => <span key={x} className="rounded-full border border-foreground/15 px-3 py-1">{x}</span>)}
            </li>
          </ul>
        )}
        {phase === 2 && scene === "bundle" && (
          <div key={`a-${i}`} className="stagger flex flex-col gap-2">
            {story.bundle.items.map((x, k) => (
              <div key={x.label} style={{ ["--d" as string]: k }} className="flex items-center gap-3 rounded-2xl bg-background p-2">
                <Thumb src={x.imageUrl} small />
                <span className="flex min-w-0 flex-1 flex-col"><span className="text-caption text-muted-foreground">{x.label} · {x.store}</span><span className="truncate text-label">{x.name}</span></span>
                <span className="shrink-0 text-label font-bold">{million(x.price)}</span>
              </div>
            ))}
            <div style={{ ["--d" as string]: story.bundle.items.length }} className="flex flex-col gap-1.5 pt-1">
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="bar-fill h-full rounded-full bg-lime" style={{ width: `${Math.min(100, Math.round((story.bundle.total / story.bundle.budget) * 100))}%` }} /></div>
              <span className="text-caption">جمع <b>{million(story.bundle.total)}</b> · {million(Math.max(0, story.bundle.budget - story.bundle.total))} از بودجه باقی می‌ماند</span>
            </div>
          </div>
        )}
        {phase === 2 && scene === "support" && story.support && (
          <div key={`a-${i}`} className="stagger flex flex-col gap-2">
            <div style={{ ["--d" as string]: 0 }} className="flex items-start gap-3 rounded-2xl bg-background p-3">
              <Thumb src={story.support.imageUrl} small />
              <span className="flex flex-col gap-1 text-body"><b className="text-label">{story.support.title}</b>{story.support.answer}</span>
            </div>
            <span style={{ ["--d" as string]: 1 }} className="text-caption text-muted-foreground">از راهنمای همین دستگاه؛ حدس نمی‌زنیم.</span>
            <span style={{ ["--d" as string]: 2 }} className="flex flex-wrap gap-1.5 text-caption">
              <span className="rounded-full border border-foreground/15 px-3 py-1">مشکل حل شد</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1 text-background"><HeadsetIcon className="size-3.5" aria-hidden />گفت‌وگو با پشتیبان</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Thumb({ src, small }: { src: string | null; small?: boolean }) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-xl bg-white p-1.5", small ? "size-12" : "size-14")}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
      {src ? <img src={src} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
    </span>
  );
}
