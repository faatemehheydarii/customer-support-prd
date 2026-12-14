"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, CheckIcon, HeadsetIcon, PackageIcon, RulerIcon, SparklesIcon, StoreIcon, UserRoundIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandingStory } from "@/server/shop/public";

// «سه کاری که خانه‌آرا برایتان می‌کند»: a scroll story. On desktop the picture stays pinned and changes with each step (Ava, Dec 14).
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون`;

const STEPS = [
  {
    key: "choose", icon: SparklesIcon, eyebrow: "انتخاب و مقایسه", title: "سه گزینه که با نیازتان جور است",
    text: "دستیار بودجه، اندازه جا و اولویت‌تان را می‌پرسد و هر بار حداکثر سه محصول با دلیل انتخاب نشان می‌دهد.",
    bullets: ["نپسندیدید؟ «سه پیشنهاد دیگر»، «ارزان‌تر» یا «برند دیگر» را بزنید.", "با «جا می‌شود؟» ابعاد وسیله را با جای خودتان می‌سنجید.", "قیمت هر فروشگاه را با زمان به‌روزرسانی‌اش می‌بینید."],
    cta: { label: "یک وسیله انتخاب کنید", q: "یه یخچال برای ۴ نفر تا ۶۰ میلیون می‌خوام" },
  },
  {
    key: "bundle", icon: PackageIcon, eyebrow: "پکیج با بودجه", title: "چند وسیله، یک بودجه",
    text: "برای جهیزیه یا آشپزخانه خانه اول، بگویید چه وسایلی لازم دارید و کل بودجه‌تان چقدر است. خانه‌آرا از فروشگاه‌های مختلف ترکیبی می‌چیند که در بودجه‌تان جا شود.",
    bullets: ["هر وسیله را جدا ارزان‌تر یا بهتر کنید، یا از پکیج بردارید.", "جمع پکیج و باقی‌مانده بودجه همیشه جلوی چشمتان است.", "هر وسیله را از سایت همان فروشگاه می‌خرید."],
    cta: { label: "پکیج خودتان را بچینید", q: "یخچال، اجاق گاز، مایکروویو و کتری برای خانه اول تا ۱۵۰ میلیون" },
  },
  {
    key: "support", icon: HeadsetIcon, eyebrow: "پشتیبانی", title: "بعد از خرید هم جواب می‌گیرید",
    text: "درباره وسیله‌ای که دارید بپرسید: راهنمای استفاده، مشکل‌های رایج، گارانتی و شرایط فروشگاه. جواب از راهنمای همان دستگاه می‌آید، نه از حدس.",
    bullets: ["اگر دستیار جواب مطمئن نداشت، همین را می‌گوید.", "گفت‌وگو با همه سابقه‌اش به کارشناس پشتیبانی می‌رسد.", "لازم نیست مشکل را از اول توضیح بدهید."],
    cta: { label: "سؤالتان را بپرسید", q: "" },
  },
] as const;

export function StoryScroll({ story }: { story: LandingStory }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
    }, { rootMargin: "-45% 0px -45% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
      <div className="flex min-w-0 flex-col">
        {STEPS.map((s, i) => (
          <div key={s.key} data-i={i} ref={(el) => { refs.current[i] = el; }} className="flex flex-col gap-5 py-10 lg:min-h-[78vh] lg:justify-center">
            <span className={cn("inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-label transition-colors", active === i ? "bg-lime" : "bg-card")}>
              <s.icon className="size-4" aria-hidden />{s.eyebrow}
            </span>
            <h3 className="font-display text-display md:text-[38px] md:leading-[1.35]">{s.title}</h3>
            <p className="text-body-lg text-muted-foreground">{s.text}</p>
            <ul className="flex flex-col gap-2.5">
              {s.bullets.map((b) => <li key={b} className="flex gap-2.5 text-body"><CheckIcon className="mt-1 size-4 shrink-0 text-lime-deep" aria-hidden />{b}</li>)}
            </ul>
            <Link href={`/app${s.cta.q ? `?q=${encodeURIComponent(s.cta.q)}` : story.support ? `?q=${encodeURIComponent(story.support.question)}` : ""}`} className="inline-flex w-fit items-center gap-2 text-label font-bold underline-offset-4 hover:underline">
              {s.cta.label}<ArrowLeftIcon className="size-4" aria-hidden />
            </Link>
            {/* phone: the picture right under its step */}
            <div className="lg:hidden"><Visual k={s.key} story={story} /></div>
          </div>
        ))}
      </div>
      <div className="hidden lg:block">
        <div className="sticky top-24 flex min-h-[560px] items-center">
          <div key={active} className="w-full"><Visual k={STEPS[active].key} story={story} /></div>
        </div>
      </div>
    </div>
  );
}

function Visual({ k, story }: { k: (typeof STEPS)[number]["key"]; story: LandingStory }) {
  if (k === "choose") return (
    <div className="stagger flex flex-col gap-3 rounded-[32px] bg-secondary p-5">
      {story.fridges.map((p, i) => (
        <div key={p.name} style={{ ["--d" as string]: i }} className={cn("flex items-center gap-4 rounded-3xl bg-card p-3 shadow-sm", i === 0 && "ring-2 ring-lime")}>
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-white p-2 sm:size-20">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
            {p.imageUrl ? <img src={p.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="truncate text-label font-bold">{p.name}</span>
            <span className="flex flex-wrap gap-1 text-caption">
              {["یخچال", "تا ۶۰ میلیون"].map((f) => <span key={f} className="inline-flex items-center gap-1 rounded-full bg-lime/70 px-2 py-0.5"><CheckIcon className="size-3" aria-hidden />{f}</span>)}
            </span>
            <span className="flex items-center gap-1 text-caption text-muted-foreground"><StoreIcon className="size-3.5 shrink-0" aria-hidden />{p.store} · ارزان‌ترین از {new Intl.NumberFormat("fa-IR").format(p.stores)} فروشگاه</span>
            <span className="font-display text-title sm:hidden">{p.price ? million(p.price) : ""}</span>
          </span>
          <span className="shrink-0 font-display text-title max-sm:hidden">{p.price ? million(p.price) : ""}</span>
        </div>
      ))}
      <div style={{ ["--d" as string]: 3 }} className="flex flex-wrap gap-2 pt-1 text-caption">
        {["سه پیشنهاد دیگر", "ارزان‌تر", "برند دیگر"].map((x) => <span key={x} className="rounded-full border border-foreground/20 bg-card px-3 py-1.5">{x}</span>)}
        <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-background"><RulerIcon className="size-3.5" aria-hidden />جا می‌شود؟</span>
      </div>
    </div>
  );
  if (k === "bundle") return (
    <div className="stagger flex flex-col gap-2.5 rounded-[32px] bg-foreground p-5 text-sidebar-foreground">
      <div style={{ ["--d" as string]: 0 }} className="flex items-baseline justify-between">
        <span className="text-label text-sidebar-muted-foreground">پکیج آشپزخانه خانه اول</span>
        <span className="font-display text-title text-lime">{million(story.bundle.total)}</span>
      </div>
      <div style={{ ["--d" as string]: 0 }} className="h-2.5 overflow-hidden rounded-full bg-ink-soft"><div className="bar-fill h-full rounded-full bg-lime" style={{ width: `${Math.min(100, Math.round((story.bundle.total / story.bundle.budget) * 100))}%` }} /></div>
      <span style={{ ["--d" as string]: 0 }} className="text-caption text-sidebar-muted-foreground">{million(Math.max(0, story.bundle.budget - story.bundle.total))} از بودجه {million(story.bundle.budget)} باقی می‌ماند</span>
      {story.bundle.items.map((x, i) => (
        <div key={x.label} style={{ ["--d" as string]: i + 1 }} className="flex items-center gap-3 rounded-2xl bg-ink-soft p-2.5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
            {x.imageUrl ? <img src={x.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-caption text-sidebar-muted-foreground">{x.label} · {x.store}</span>
            <span className="truncate text-label">{x.name}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <b className="text-label">{million(x.price)}</b>
            <span className="flex gap-1 text-sidebar-muted-foreground [&_svg]:size-3.5"><ArrowDownIcon aria-label="ارزان‌تر" /><ArrowUpIcon aria-label="بهتر" /></span>
          </span>
        </div>
      ))}
    </div>
  );
  const s = story.support;
  if (!s) return null;
  return (
    <div className="stagger flex flex-col gap-3 rounded-[32px] bg-secondary p-5">
      <div style={{ ["--d" as string]: 0 }} className="ms-auto max-w-[85%] rounded-3xl rounded-ee-md bg-foreground px-4 py-2.5 text-body text-background">{s.question}</div>
      <div style={{ ["--d" as string]: 1 }} className="flex max-w-[92%] items-start gap-3 rounded-3xl rounded-es-md bg-card p-3.5 shadow-sm">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
          {s.imageUrl ? <img src={s.imageUrl} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply" /> : null}
        </span>
        <span className="flex flex-col gap-1 text-body"><b className="text-label">{s.title} · {s.product}</b>{s.answer}</span>
      </div>
      <div style={{ ["--d" as string]: 2 }} className="flex flex-wrap gap-2 text-caption">
        <span className="rounded-full border border-foreground/20 bg-card px-3 py-1.5">مشکل حل شد</span>
        <span className="rounded-full border border-foreground/20 bg-card px-3 py-1.5">نه، هنوز مشکل دارد</span>
      </div>
      <div style={{ ["--d" as string]: 3 }} className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-lime">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lime"><UserRoundIcon className="size-5" aria-hidden /></span>
        <span className="flex flex-col text-body"><b className="text-label">کارشناس پشتیبانی گفت‌وگو را تحویل گرفت</b><span className="text-caption text-muted-foreground">با همه پیام‌های قبلی؛ لازم نیست از اول توضیح بدهید.</span></span>
      </div>
    </div>
  );
}
