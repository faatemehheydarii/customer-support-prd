import Link from "next/link";
import { ClockIcon, HeadsetIcon, PackageIcon, ScaleIcon, ShieldCheckIcon, SparklesIcon, StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportSection } from "@/components/landing/support-section";
import { PartnerStrip } from "@/components/landing/partner-strip";
import { DecisionView, type DecisionRow } from "@/components/landing/decision-demo";
import { HeroPhone } from "@/components/landing/hero-phone";
import { McpSection } from "@/components/landing/mcp-section";
import { HomeSimulator } from "@/components/landing/home-simulator";
import { PartnerForm } from "@/components/landing/partner-form";
import { Reveal } from "@/components/landing/reveal";
import { StartBox } from "@/components/landing/start-box";
import { StoryScroll } from "@/components/landing/story-scroll";
import { WidgetShowcase } from "@/components/landing/widget-showcase";
import { landingCategories, landingStory, partnerStores, simulatorCatalog } from "@/server/shop/public";

export const dynamic = "force-dynamic";

// SCR-30 landing v3 (Ava, 2026-12-14): one promise, three jobs (choose · package · support), a scroll story, a live-looking widget.
// Copy follows REV-01 §6; tone: conversational and professional, «شما» everywhere.
const JOBS = [
  { icon: SparklesIcon, text: "وسیله‌ای که با نیاز، بودجه و جای خانه‌تان جور است" },
  { icon: PackageIcon, text: "پکیج چند وسیله با یک بودجه، از چند فروشگاه" },
  { icon: HeadsetIcon, text: "جواب سؤال‌ها و مشکل‌ها، حتی بعد از خرید" },
];
const TRUST = [
  { icon: ClockIcon, title: "قیمت با زمانش", text: "کنار هر قیمت نوشته شده آخرین بار کی به‌روز شده. اگر قدیمی باشد، همین را می‌گوییم." },
  { icon: ScaleIcon, title: "پیشنهاد، نه تبلیغ", text: "ترتیب گزینه‌ها فقط بر اساس خواسته‌های شماست، نه اینکه از کدام فروشگاه باشد." },
  { icon: ShieldCheckIcon, title: "عکس شما نمی‌ماند", text: "عکسی که از جای خالی یا وسیله‌تان می‌فرستید، بعد از ۲۴ ساعت پاک می‌شود." },
];
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون`;
// One page gutter for every section (Ava, Dec 12): same container, same side margins top to bottom.
const WRAP = "mx-auto w-full max-w-6xl px-6 sm:px-10";
const H2 = "font-display text-display md:text-[44px] md:leading-[1.3]";

export default async function Landing() {
  const [categories, partners, sim, story] = await Promise.all([landingCategories(), partnerStores(), simulatorCatalog(), landingStory()]);
  const labels = Object.fromEntries(categories.map((c) => [c.key, c.label]));
  const fridges = sim.filter((p) => p.category === "fridge" && p.imageUrl).sort((x, y) => x.price - y.price);
  const a = fridges.find((p) => p.price < 60_000_000 && (p.tier ?? 1) >= 2) ?? fridges[0] ?? null;
  const b = fridges.find((p) => p.slug !== a?.slug) ?? null;
  // Every cell comes from catalog data (review, Dec 14: no hand-written A+/«حجم کافی»).
  const E = ["A+++", "A++", "A+", "A", "B", "C"];
  const eRank = (v: string | null) => (v ? E.indexOf(v) : -1);
  const rows: DecisionRow[] = a && b ? [
    { need: "بودجه تا ۶۰ میلیون", cells: [a, b].map((p) => ({ value: million(p.price), fit: p.price <= 60_000_000 ? "yes" : "no" })) },
    ...(a.widthCm && b.widthCm ? [{ need: "جا: عرض تا ۷۰ سانت", cells: [a, b].map((p) => ({ value: `عرض ${p.widthCm} سانت`, fit: (p.widthCm! <= 70 ? "yes" : "no") as "yes" | "no" })) }] : []),
    ...(a.energy && b.energy ? [{ need: "مصرف برق کم", cells: [a, b].map((p) => ({ value: `رده ${p.energy}`, fit: (eRank(p.energy) >= 0 && eRank(p.energy) <= 2 ? "yes" : "near") as "yes" | "near" })) }] : []),
  ] : [];
  const aAll = rows.length > 0 && rows.every((r) => r.cells[0].fit === "yes");
  const bMiss = rows.filter((r) => r.cells[1].fit !== "yes").map((r) => r.need.replace(/^جا: /, ""));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className={`${WRAP} flex h-16 items-center justify-between gap-4`}>
          <Link href="/" className="font-display text-display leading-none">خانه‌آرا</Link>
          <nav className="hidden items-center gap-7 text-label md:flex">
            <a href="#how" className="hover:underline">چطور کار می‌کند</a>
            <a href="#plan" className="hover:underline">پکیج با بودجه</a>
            <a href="#support" className="hover:underline">پشتیبانی</a>
            <a href="#stores" className="hover:underline">برای فروشگاه‌ها</a>
            <Link href="/jooya" className="hover:underline">جویا</Link>
          </nav>
          <Button asChild><Link href="/app">از دستیار بپرسید</Link></Button>
        </div>
      </header>

      <main>
        {/* Hero: one promise, three jobs, three ways in */}
        <section>
          <div className={`${WRAP} grid grid-cols-1 items-center gap-12 pb-20 pt-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14 lg:pt-16`}>
            <div className="flex flex-col gap-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-card px-4 py-1.5 text-label shadow-sm"><span className="live-dot" />دستیار خرید و پشتیبانی لوازم خانگی</span>
              <h1 className="font-display text-[32px] leading-[1.35] sm:text-[40px] md:text-[48px]">از انتخاب تا بعد از خرید،<br className="max-sm:hidden" /> یک دستیار برای لوازم خانگی</h1>
              <ul className="flex flex-col gap-2.5">
                {JOBS.map((j) => (
                  <li key={j.text} className="flex items-center gap-3 text-body-lg">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-lime"><j.icon className="size-4" aria-hidden /></span>{j.text}
                  </li>
                ))}
              </ul>
              <StartBox />
            </div>
            <HeroPhone />
          </div>
        </section>
        <PartnerStrip stores={partners} />

        {/* Three jobs as a scroll story */}
        <section id="how" className="scroll-mt-16 border-t border-foreground/10">
          <div className={`${WRAP} pt-20`}>
            <h2 className={`${H2} max-w-2xl`}>سه نمونه از کار خانه‌آرا</h2>
            <p className="mt-3 max-w-2xl text-body-lg text-muted-foreground">سه موقعیت رایج در خرید و نگهداری لوازم خانگی، و اینکه خانه‌آرا در هر کدام چه کاری می‌کند.</p>
          </div>
          <div className={WRAP}><StoryScroll story={story} /></div>
        </section>

        <McpSection />

        {/* One choice, explained: the result first, then the table */}
        {a && b && (
          <section className={`${WRAP} grid grid-cols-1 items-center gap-10 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16`}>
            <Reveal className="flex flex-col gap-5">
              <h2 className={H2}>هر گزینه کنار چیزی که خواستید</h2>
              <p className="text-body-lg text-muted-foreground" style={{ ["--d" as string]: 1 }}>اول نتیجه را می‌بینید: کدام گزینه با خواسته‌هایتان جور است و چرا. بعد هر خواسته را کنار مشخصات واقعی هر محصول: بودجه، اندازه‌ی جا، مصرف برق.</p>
              <Button asChild size="lg" className="w-fit" style={{ ["--d" as string]: 2 }}><Link href={`/app?q=${encodeURIComponent("یه یخچال تا ۶۰ میلیون می‌خوام، جاش ۷۰ سانته")}`}>نیاز خودتان را بگویید</Link></Button>
            </Reveal>
            <Reveal className="flex flex-col gap-3">
              <p className="rounded-3xl bg-lime px-5 py-4 text-body-lg font-medium">{aAll ? `${a.name} با همه‌ی خواسته‌های شما جور است.` : `${a.name} به خواسته‌های شما نزدیک‌تر است.`}{bMiss.length > 0 ? ` گزینه‌ی دوم در «${bMiss.join("» و «")}» کم می‌آورد.` : ""}</p>
              <div style={{ ["--d" as string]: 1 }}><DecisionView products={[a, b]} rows={rows} verdict="" /></div>
            </Reveal>
          </section>
        )}

        {/* Package with a budget */}
        {sim.length > 0 && (
          <section id="plan" className="scroll-mt-16 bg-foreground py-20 text-sidebar-foreground">
            <div className={WRAP}>
              <Reveal className="mb-10 flex max-w-2xl flex-col gap-3">
                <h2 className={H2}>پکیج لوازم خانگی با بودجه شما</h2>
                <p className="text-body-lg text-sidebar-muted-foreground" style={{ ["--d" as string]: 1 }}>یک سناریو انتخاب کنید و بودجه را جابه‌جا کنید. از قیمت‌های فروشگاه‌های همکار، ترکیبی می‌چینیم که در بودجه‌تان جا شود. بعد در گفت‌وگو هر وسیله را عوض کنید.</p>
              </Reveal>
              <HomeSimulator items={sim} labels={labels} />
            </div>
          </section>
        )}

        {/* After the purchase: support as its own pillar (review, Dec 14) */}
        <SupportSection storeAnswer={story.widget ? { q: story.widget.question, a: story.widget.answer, store: story.widget.store } : null} />

        {/* Transparency and privacy: small, below the features (review, Dec 14) */}
        <section aria-labelledby="trust-h" className={`${WRAP} py-16`}>
          <h2 id="trust-h" className="mb-6 text-title-lg font-bold">شفافیت و حریم خصوصی</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {TRUST.map((t) => (
              <li key={t.title} className="flex gap-3 rounded-3xl bg-card p-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"><t.icon className="size-4" aria-hidden /></span>
                <span className="flex flex-col gap-1"><b className="text-label">{t.title}</b><span className="text-body text-muted-foreground">{t.text}</span></span>
              </li>
            ))}
          </ul>
        </section>

        {/* For stores: the widget, shown working */}
        <section id="stores" className="scroll-mt-16 bg-secondary">
          <div className={`${WRAP} grid grid-cols-1 items-center gap-10 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14`}>
            <Reveal className="flex flex-col gap-5">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-label"><StoreIcon className="size-4" aria-hidden />برای فروشگاه‌ها</span>
              <h2 className={H2} style={{ ["--d" as string]: 1 }}>دستیار خانه‌آرا روی سایت فروشگاه شما</h2>
              <p className="text-body-lg text-muted-foreground" style={{ ["--d" as string]: 2 }}>با یک خط کد، دستیار روی سایت شما فقط با محصولات و قیمت‌های خودتان کار می‌کند.</p>
              <ul className="flex flex-col gap-2.5 text-body" style={{ ["--d" as string]: 3 }}>
                <li>· به سؤال‌های تکراری مشتری درباره محصول، ارسال و گارانتی جواب می‌دهد.</li>
                <li>· سؤال‌هایی را که جوابشان را ندارد، با سابقه گفت‌وگو به کارشناس پشتیبانی می‌سپارد.</li>
                <li>· موضوع‌های پرتکرار سؤال مشتری‌ها را در پنل گزارش می‌کند.</li>
              </ul>
              <p className="text-body text-muted-foreground" style={{ ["--d" as string]: 4 }}>همکاری در فاز اول رایگان است.</p>
              <div className="flex flex-wrap gap-3" style={{ ["--d" as string]: 5 }}>
                <Button asChild size="lg"><a href="#partner-form">درخواست همکاری</a></Button>
                <Button asChild variant="outline" size="lg"><Link href="/demo-store">ویجت را روی فروشگاه نمونه امتحان کنید</Link></Button>
              </div>
            </Reveal>
            {story.widget && <WidgetShowcase w={story.widget} />}
          </div>
          <div className={`${WRAP} pb-20`}>
            <div id="partner-form" className="scroll-mt-20 mx-auto max-w-2xl rounded-[28px] bg-card p-6 shadow-md">
              <h3 className="mb-5 text-title font-bold">درخواست همکاری</h3>
              <PartnerForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-foreground text-sidebar-foreground">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-8`}>
          <span className="flex flex-col gap-1">
            <span className="font-display text-title-lg">خانه‌آرا</span>
            <span className="text-caption text-sidebar-muted-foreground">دستیار خرید و پشتیبانی لوازم خانگی</span>
          </span>
          <nav className="flex items-center gap-4 text-caption text-sidebar-muted-foreground">
            <span>ورود همکاران:</span>
            <Link href="/store" className="hover:text-sidebar-foreground">پنل فروشگاه</Link>
            <Link href="/admin" className="hover:text-sidebar-foreground">پنل پشتیبانی</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
