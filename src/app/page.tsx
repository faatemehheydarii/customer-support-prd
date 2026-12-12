import Link from "next/link";
import { BadgeCheckIcon, CameraIcon, ClockIcon, ListChecksIcon, MessageCircleIcon, ShieldCheckIcon, StoreIcon, WrenchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PartnerForm } from "@/components/landing/partner-form";
import { StartBox } from "@/components/landing/start-box";
import { landingCategories, partnerStoreNames } from "@/server/shop/public";

export const dynamic = "force-dynamic";

// SCR-30 landing (PRD-05d §5d.2, L0–L7). Copy is (پیشنهاد); look follows the tokens until the visual update (DEC-369).
const STEPS = [
  { icon: MessageCircleIcon, title: "نیازتان را بگویید", text: "با زبان خودتان بنویسید یا از وسیله یا آشپزخانه‌تان عکس بفرستید." },
  { icon: ListChecksIcon, title: "سه گزینه مناسب بگیرید", text: "با دلیل انتخاب، قیمت چند فروشگاه و زمان به‌روزرسانی هر قیمت." },
  { icon: StoreIcon, title: "مقایسه کنید و بخرید", text: "کنار هم مقایسه کنید و از فروشگاهی که می‌خواهید خرید کنید." },
];
const TRUST = [
  { icon: ClockIcon, text: "قیمت و موجودی همیشه با زمان به‌روزرسانی" },
  { icon: BadgeCheckIcon, text: "پیشنهاد بر پایه نیاز شما، نه تبلیغ" },
  { icon: ShieldCheckIcon, text: "عکسی که می‌فرستید پس از ۲۴ ساعت پاک می‌شود" },
];

export default async function Landing() {
  const [categories, partners] = await Promise.all([landingCategories(), partnerStoreNames()]);
  return (
    <div className="min-h-screen bg-background">
      {/* L0 */}
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="text-title font-bold">دستیار لوازم خانگی</Link>
          <nav className="flex items-center gap-5 text-label max-md:hidden">
            <a href="#buyers" className="hover:text-primary">برای خریداران</a>
            <a href="#stores" className="hover:text-primary">برای فروشگاه‌ها</a>
            <a href="#partner-form" className="hover:text-primary">درخواست همکاری</a>
          </nav>
          <Button asChild><Link href="/app">شروع گفت‌وگو</Link></Button>
        </div>
      </header>

      <main>
        {/* L1 */}
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 pb-14 pt-14 text-center md:pt-20">
          <h1 className="text-display font-bold md:text-[40px] md:leading-[56px]">لوازم خانگی مناسب را، بدون سردرگمی، پیدا کنید</h1>
          <p className="max-w-2xl text-body-lg text-muted-foreground">
            دستیار خرید و پشتیبانی که نیاز شما را می‌فهمد، از میان چند فروشگاه سه گزینه مناسب را با قیمت و دلیل پیشنهاد می‌دهد و بعد از خرید هم در استفاده کنارتان است.
          </p>
          <StartBox />
          {partners.length > 0 && (
            <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-caption text-muted-foreground">
              <StoreIcon className="size-4" aria-hidden />
              پیشنهادها فقط از فروشگاه‌های همکار ما:
              {partners.map((n) => <span key={n} className="rounded-full bg-muted px-2 py-0.5 text-foreground">{n}</span>)}
            </p>
          )}
        </section>

        {/* L2 */}
        <section id="buyers" className="border-y bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="mb-8 text-center text-title-lg font-bold">چطور کار می‌کند</h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
                  <span className="flex items-center gap-2 text-caption text-muted-foreground">
                    <s.icon className="size-5 text-primary" aria-hidden /> گام {["۱", "۲", "۳"][i]}
                  </span>
                  <h3 className="text-title font-bold">{s.title}</h3>
                  <p className="text-body text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* L3 */}
        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="mb-3 flex items-center gap-2 text-title font-bold"><ListChecksIcon className="size-5 text-primary" aria-hidden />کمک به خرید</h2>
            <ul className="flex list-disc flex-col gap-1.5 ps-5 text-body text-muted-foreground">
              <li>پیشنهاد بر اساس اندازه، بودجه، سبک و نیاز خانه شما</li>
              <li>مقایسه کنار هم مشخصات، قیمت و گارانتی</li>
              <li>اگر بودجه ندارید، دستیار کمکتان می‌کند انتخاب را محدود کنید</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="mb-3 flex items-center gap-2 text-title font-bold"><WrenchIcon className="size-5 text-primary" aria-hidden />پشتیبانی</h2>
            <ul className="flex list-disc flex-col gap-1.5 ps-5 text-body text-muted-foreground">
              <li>راهنمای استفاده و نگهداری وسیله</li>
              <li>شرایط گارانتی و قدم‌های رفع مشکل رایج</li>
              <li>هر وقت لازم بود، گفت‌وگو با پشتیبان انسانی</li>
            </ul>
          </div>
        </section>

        {/* L4 */}
        <section className="mx-auto max-w-6xl px-4 pb-14">
          <ul className="grid gap-3 md:grid-cols-3">
            {TRUST.map((t) => (
              <li key={t.text} className="flex items-center gap-3 rounded-xl bg-muted/50 p-4 text-body">
                <t.icon className="size-5 shrink-0 text-primary" aria-hidden />{t.text}
              </li>
            ))}
          </ul>
        </section>

        {/* L6 */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-14 text-center">
            <h2 className="mb-5 text-title-lg font-bold">از چه وسیله‌ای شروع کنیم؟</h2>
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((c) => (
                <Link key={c.key} href={`/app?q=${encodeURIComponent(c.label)}`} className="rounded-full border bg-card px-4 py-2 text-label hover:border-primary hover:text-primary">
                  {c.label}
                </Link>
              ))}
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-caption text-muted-foreground">
              <CameraIcon className="size-4" aria-hidden />می‌توانید عکس وسیله یا فضای آشپزخانه را هم بفرستید.
            </p>
          </section>
        )}

        {/* L5 */}
        <section id="stores" className="border-t bg-muted/40">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <h2 className="text-title-lg font-bold">برای فروشگاه‌ها</h2>
              <p className="text-body-lg text-muted-foreground">دستیار را با یک خط کد روی سایت خودتان بگذارید.</p>
              <ul className="flex list-disc flex-col gap-1.5 ps-5 text-body text-muted-foreground">
                <li>فقط محصولات و قیمت‌های فروشگاه خودتان را نشان می‌دهد</li>
                <li>به سؤال‌های تکراری مشتری درباره محصول، ارسال و گارانتی پاسخ می‌دهد</li>
                <li>نیاز مشتری‌ها را برایتان جمع می‌کند</li>
                <li>همکاری در فاز اول رایگان است</li>
              </ul>
              <Button asChild variant="outline" className="w-fit"><Link href="/demo-store">دیدن ویجت روی یک فروشگاه نمونه</Link></Button>
            </div>
            <div id="partner-form" className="scroll-mt-20 rounded-2xl border bg-card p-5">
              <h3 className="mb-4 text-title font-bold">درخواست همکاری</h3>
              <PartnerForm />
            </div>
          </div>
        </section>
      </main>

      {/* L7 */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-caption text-muted-foreground">
          <span>نسخه نمایشی؛ داده‌ها نمونه‌اند.</span>
          <nav className="flex gap-4">
            <Link href="/store" className="hover:text-foreground">پنل فروشگاه</Link>
            <Link href="/admin" className="hover:text-foreground">پنل پشتیبانی</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
