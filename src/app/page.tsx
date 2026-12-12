import Link from "next/link";
import { ArrowLeftIcon, CameraIcon, ClockIcon, MessageCircleIcon, ScaleIcon, ShieldCheckIcon, StoreIcon, WrenchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DecisionView, type DecisionRow } from "@/components/landing/decision-demo";
import { HeroPreview } from "@/components/landing/hero-preview";
import { HomeSimulator } from "@/components/landing/home-simulator";
import { PartnerForm } from "@/components/landing/partner-form";
import { StartBox } from "@/components/landing/start-box";
import { landingCategories, partnerStoreNames, simulatorCatalog } from "@/server/shop/public";

export const dynamic = "force-dynamic";

// SCR-30 landing, direction A (2026-12-12). Sections L0–L8; copy is (پیشنهاد). Product photos are remote (Ava, route 2).
const STEPS = [
  { n: "۱", icon: MessageCircleIcon, title: "نیازتان را بگویید", text: "با زبان خودتان؛ یا از وسیله و آشپزخانه‌تان عکس بفرستید." },
  { n: "۲", icon: ScaleIcon, title: "سه گزینه سنجیده بگیرید", text: "با دلیل انتخاب، قیمت چند فروشگاه و زمان به‌روزرسانی هر قیمت." },
  { n: "۳", icon: StoreIcon, title: "مقایسه کنید و بخرید", text: "بر اساس خواسته‌های خودتان، از فروشگاهی که می‌خواهید." },
];
const TRUST = [
  { icon: ClockIcon, title: "قیمت با تاریخ", text: "کنار هر قیمت نوشته‌ایم کی به‌روز شده؛ قیمت قدیمی را قدیمی می‌گوییم." },
  { icon: ScaleIcon, title: "پیشنهاد، نه تبلیغ", text: "رتبه‌بندی فقط بر اساس نیاز شماست. پیشنهاد اسپانسری برچسب دارد." },
  { icon: ShieldCheckIcon, title: "عکس شما نمی‌ماند", text: "عکسی که برای دستیار می‌فرستید پس از ۲۴ ساعت پاک می‌شود." },
];
const million = (n: number) => `${new Intl.NumberFormat("fa-IR").format(Math.round(n / 100_000) / 10)} میلیون`;
const H2 = "font-display text-display md:text-[44px] md:leading-[1.3]";

export default async function Landing() {
  const [categories, partners, sim] = await Promise.all([landingCategories(), partnerStoreNames(), simulatorCatalog()]);
  const labels = Object.fromEntries(categories.map((c) => [c.key, c.label]));
  const fridges = sim.filter((p) => p.category === "fridge").sort((x, y) => x.price - y.price);
  const a = fridges.find((p) => p.price < 60_000_000 && (p.tier ?? 1) >= 2) ?? fridges[0] ?? null;
  const b = fridges.find((p) => p.slug !== a?.slug) ?? null;
  const rows: DecisionRow[] = a && b ? [
    { need: "بودجه تا ۶۰ میلیون", cells: [a, b].map((p) => ({ value: million(p.price), fit: p.price <= 60_000_000 ? "yes" : "no" })) },
    { need: "برای خانواده ۴ نفره", cells: [{ value: "حجم کافی", fit: "yes" }, { value: "کمی کوچک", fit: "near" }] },
    { need: "جا: عرض تا ۷۰ سانت", cells: [{ value: "جا می‌شود", fit: "yes" }, { value: "جا می‌شود", fit: "yes" }] },
    { need: "کم‌مصرف", cells: [{ value: "A+", fit: "yes" }, { value: "A", fit: "near" }] },
  ] : [];
  const catImages = Object.fromEntries(categories.map((c) => [c.key, sim.find((p) => p.category === c.key && p.imageUrl)?.imageUrl ?? null]));

  return (
    <div className="min-h-screen bg-background">
      {/* L0 */}
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <Link href="/" className="font-display text-display leading-none">خانه‌آرا</Link>
          <nav className="flex items-center gap-7 text-label max-md:hidden">
            <a href="#how" className="hover:underline">چطور کار می‌کند</a>
            <a href="#plan" className="hover:underline">تجهیز با بودجه</a>
            <a href="#stores" className="hover:underline">برای فروشگاه‌ها</a>
          </nav>
          <Button asChild><Link href="/app">شروع گفت‌وگو</Link></Button>
        </div>
      </header>

      <main>
        {/* L1 — hero */}
        <section className="relative overflow-hidden">
          <span aria-hidden className="pointer-events-none absolute -bottom-12 start-[-2%] select-none whitespace-nowrap font-display text-[230px] leading-none text-sand-deep/50 max-md:hidden">خانه‌آرا</span>
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-24 pt-14 lg:grid-cols-2 lg:pt-20">
            <div className="flex flex-col gap-7">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-card px-4 py-1.5 text-label shadow-sm"><span className="live-dot" />دستیار هوشمند خرید و پشتیبانی لوازم خانگی</span>
              <h1 className="font-display text-[34px] leading-[1.35] sm:text-[42px] md:text-[60px]">وسیله درست برای خانه‌ات،<br className="max-sm:hidden" /> بدون گشتن بین ده‌ها سایت</h1>
              <p className="max-w-xl text-body-lg text-muted-foreground">بگو چه لازم داری، چقدر جا داری و چقدر می‌خواهی خرج کنی. خانه‌آرا از میان فروشگاه‌های همکار سه گزینه سنجیده با قیمت به‌روز پیشنهاد می‌دهد و بعد از خرید هم کنارت است.</p>
              <StartBox />
              {partners.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
                  <StoreIcon className="size-4" aria-hidden />فقط از فروشگاه‌های همکار:
                  {partners.map((n) => <span key={n} className="rounded-full border border-border bg-card px-3 py-1 text-foreground">{n}</span>)}
                </div>
              )}
            </div>
            <HeroPreview product={a} ask="یه یخچال برای خانواده ۴ نفره تا ۶۰ میلیون، عرض جام ۷۰ سانته" />
          </div>
        </section>

        {/* L2 — how it works: a path, not a card grid */}
        <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
          <h2 className={`${H2} mb-12`}>سه قدم تا انتخاب مطمئن</h2>
          <ol className="relative grid gap-10 md:grid-cols-3">
            <span aria-hidden className="absolute inset-x-8 top-8 hidden h-px bg-foreground/20 md:block" />
            {STEPS.map((s) => (
              <li key={s.n} className="relative flex flex-col gap-4">
                <span className="flex size-16 items-center justify-center rounded-full bg-foreground font-display text-display text-background">{s.n}</span>
                <h3 className="flex items-center gap-2 text-title font-bold"><s.icon className="size-5" aria-hidden />{s.title}</h3>
                <p className="max-w-xs text-body-lg text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* L3 — decision view */}
        {a && b && (
          <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="flex flex-col gap-5">
              <h2 className={H2}>مقایسه بر اساس خواسته‌های خودتان</h2>
              <p className="text-body-lg text-muted-foreground">به‌جای جدول طولانی مشخصات، هر محصول را کنار نیاز شما می‌گذاریم: بودجه، جا، تعداد نفرات، مصرف. علامت سبز یعنی جور است.</p>
              <ul className="flex flex-col gap-3 text-body-lg">
                <li className="flex items-center gap-3"><WrenchIcon className="size-5" aria-hidden />بعد از خرید: راهنمای استفاده، گارانتی و رفع مشکل</li>
                <li className="flex items-center gap-3"><CameraIcon className="size-5" aria-hidden />عکس آشپزخانه یا وسیله‌تان را بفرستید</li>
              </ul>
            </div>
            <DecisionView products={[a, b]} rows={rows} verdict={`${a.name} با همه خواسته‌های شما جور است؛ گزینه دوم برای ۴ نفر کمی کوچک است.`} />
          </section>
        )}

        {/* L8 — home equipping simulation */}
        {sim.length > 0 && (
          <section id="plan" className="scroll-mt-16 bg-foreground py-20 text-sidebar-foreground">
            <div className="mx-auto max-w-7xl px-5">
              <h2 className={`${H2} mb-3`}>خانه‌ات را با بودجه‌ات بچین</h2>
              <p className="mb-10 max-w-2xl text-body-lg text-sidebar-muted-foreground">یک سناریو انتخاب کن و بودجه را جابه‌جا کن؛ از قیمت‌های واقعی فروشگاه‌های همکار، بهترین ترکیب را می‌چینیم.</p>
              <HomeSimulator items={sim} labels={labels} />
            </div>
          </section>
        )}

        {/* L6 — categories with real photos */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 py-20">
            <h2 className={`${H2} mb-8`}>از چه وسیله‌ای شروع کنیم؟</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {categories.map((c) => (
                <li key={c.key}>
                  <Link href={`/app?q=${encodeURIComponent(c.label)}`} className="group flex flex-col gap-3 rounded-3xl bg-card p-3 transition-transform hover:-translate-y-0.5">
                    <span className="flex aspect-square items-center justify-center rounded-2xl bg-white p-5">
                      {/* eslint-disable-next-line @next/next/no-img-element -- remote product photo */}
                      {catImages[c.key] ? <img src={catImages[c.key]!} alt="" className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform group-hover:scale-105" loading="lazy" /> : null}
                    </span>
                    <span className="flex items-center justify-between px-1 text-label font-bold">{c.label}<ArrowLeftIcon className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* L4 — trust */}
        <section className="mx-auto max-w-7xl px-5 pb-20">
          <ul className="grid gap-8 border-y border-foreground/15 py-10 md:grid-cols-3">
            {TRUST.map((t) => (
              <li key={t.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime"><t.icon className="size-5" aria-hidden /></span>
                <span className="flex flex-col gap-1"><b className="text-title">{t.title}</b><span className="text-body text-muted-foreground">{t.text}</span></span>
              </li>
            ))}
          </ul>
        </section>

        {/* L5 — for stores */}
        <section id="stores" className="scroll-mt-16 bg-secondary">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <h2 className={H2}>فروشگاه دارید؟<br />دستیار را روی سایت خودتان بگذارید</h2>
              <p className="text-body-lg text-muted-foreground">با یک خط کد، دستیار فقط با محصولات و قیمت‌های فروشگاه شما روی سایت‌تان کار می‌کند؛ به سؤال‌های تکراری مشتری پاسخ می‌دهد و نیاز مشتری‌ها را برایتان جمع می‌کند. همکاری در فاز اول رایگان است.</p>
              <Button asChild variant="outline" size="lg" className="w-fit"><Link href="/demo-store">دیدن ویجت روی فروشگاه نمونه</Link></Button>
            </div>
            <div id="partner-form" className="scroll-mt-20 rounded-[28px] bg-card p-6 shadow-md">
              <h3 className="mb-5 text-title font-bold">درخواست همکاری</h3>
              <PartnerForm />
            </div>
          </div>
        </section>
      </main>

      {/* L7 */}
      <footer className="bg-foreground text-sidebar-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8">
          <span className="font-display text-title-lg">خانه‌آرا</span>
          <nav className="flex gap-6 text-caption text-sidebar-muted-foreground">
            <Link href="/store" className="hover:text-sidebar-foreground">پنل فروشگاه</Link>
            <Link href="/admin" className="hover:text-sidebar-foreground">پنل پشتیبانی</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
