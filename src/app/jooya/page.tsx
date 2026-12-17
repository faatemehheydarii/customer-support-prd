import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon, MapIcon, PlaneIcon, RecycleIcon, SearchIcon, ShoppingBagIcon, UtensilsIcon } from "@/components/icons/jooya-icons";
import { DeviceShowcase } from "@/demo/showcase";
import { SERVICE_GROUPS } from "@/demo/services";
import { JooyaSearch } from "@/demo/jooya/search-box";

export const metadata: Metadata = {
  title: "جویا — جستجوی مکالمه‌ای برای نیازهای روزمره",
  description: "نیازت را به زبان خودت بگو؛ جویا از سرویس‌های ایرانی مثل دیجی‌کالا، ترب، اسنپ‌فود، جاباما و نشان جواب را کنار هم می‌آورد.",
  robots: { index: false },
};

const DOMAINS = [
  { icon: UtensilsIcon, title: "غذا", q: "فست‌فود نزدیک من تا ۵۰۰ هزار", src: "اسنپ‌فود، تپسی‌فود، نشان" },
  { icon: PlaneIcon, title: "سفر و اقامت", q: "دو شب شمال با خانواده، تا ۲۰ میلیون", src: "جاباما، اتاقک، علی‌بابا" },
  { icon: ShoppingBagIcon, title: "خرید و مقایسه‌ی قیمت", q: "کت‌وشلوار رسمی زیر ۲۰ میلیون", src: "دیجی‌کالا، ترب، دیجی‌استایل" },
  { icon: MapIcon, title: "مسیر و نقشه", q: "از مترو آزادی تا تجریش", src: "نشان، بلد" },
  { icon: RecycleIcon, title: "دست‌دوم", q: "یخچالم رو توی دیوار چند بفروشم؟", src: "دیوار، شیپور" },
  { icon: BookOpenIcon, title: "فارسی و دانستنی", q: "یه فال حافظ بگیر", src: "گنجور، ویکی‌پدیای فارسی" },
];

export default function JooyaLanding() {
  return (
    <div className="min-h-dvh bg-[#f3ede3] text-[#1a1714]">
      <header className="sticky top-0 z-30 border-b border-[#1a1714]/10 bg-[#f3ede3]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3.5 sm:px-10">
          <Link href="/jooya" className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-[12px] bg-[#1a1714] text-lime"><SearchIcon className="size-[18px]" strokeWidth={2.6} /></span><b className="font-display text-[26px] leading-none">جویا</b></Link>
          <span className="hidden gap-5 text-[14px] text-[#665c52] md:flex"><a href="#what">چه کار می‌کند</a><a href="#services">سرویس‌ها</a><a href="#story">از کجا آمد</a></span>
          <Link href="/jooya/app" className="ms-auto flex items-center gap-2 rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea]">شروع جستجو<ArrowLeftIcon className="size-4" /></Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 pb-16 pt-12 sm:px-10 lg:grid-cols-[1fr_420px] lg:pt-16">
        <div className="flex min-w-0 flex-col gap-6">
          <span className="w-fit rounded-full bg-lime px-3.5 py-1.5 text-[13px] font-bold">جستجوی مکالمه‌ای فارسی</span>
          <h1 className="font-display text-[42px] leading-[1.25] sm:text-[56px]">یک جمله بگو؛<br />جویا از سرویس‌های ایرانی پیدایش می‌کند.</h1>
          <p className="max-w-xl text-[17px] leading-8 text-[#665c52]">به‌جای گشتن بین ده‌ها سایت و اپ، نیازت را همان‌طور که به یک دوست می‌گویی بنویس یا بگو. جویا غذا، سفر، خرید، مسیر و هر نیاز روزمره را از دیجی‌کالا، ترب، اسنپ‌فود، جاباما، نشان و بقیه کنار هم می‌آورد؛ با منبع و زمان هر اطلاعات.</p>
          <JooyaSearch />
        </div>
        <div className="flex flex-col items-center gap-3">
          <DeviceShowcase device="mobile" src="/jooya/app?s=food" title="جویا — نمونه‌ی جستجوی غذا" className="h-[580px] sm:h-[640px]" />
          <span className="text-center text-[12px] text-[#665c52]">نمونه‌ی تعاملی · داده‌ها نمونه‌اند</span>
        </div>
      </section>

      <section id="what" className="scroll-mt-16 border-t border-[#1a1714]/10 py-16">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <h2 className="mb-2 font-display text-[34px] leading-tight sm:text-[42px]">یک جستجو، برای همه‌ی نیازهای روزمره</h2>
          <p className="mb-8 max-w-2xl text-[16px] text-[#665c52]">هر کدام را بزنید تا در جویا ببینید.</p>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((d) => (
              <li key={d.title}>
                <Link href={`/jooya/app?q=${encodeURIComponent(d.q)}`} className="group flex h-full flex-col gap-3 rounded-[26px] bg-[#fbf8f3] p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <span className="flex items-center gap-2"><span className="flex size-10 items-center justify-center rounded-full bg-[#1a1714] text-lime"><d.icon className="size-5" /></span><b className="text-[17px]">{d.title}</b></span>
                  <span className="w-fit rounded-2xl rounded-ee-md bg-[#1a1714] px-3.5 py-2 text-[14px] text-[#f7f2ea]">«{d.q}»</span>
                  <span className="mt-auto text-[13px] text-[#665c52]">از: {d.src}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="services" className="scroll-mt-16 bg-[#1a1714] py-16 text-[#f7f2ea]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <h2 className="mb-2 font-display text-[34px] leading-tight sm:text-[42px]">به سرویس‌های ایرانی وصل می‌شود</h2>
          <p className="mb-8 max-w-2xl text-[15px] leading-7 text-[#b3a797]">از طریق سرورهای متن‌باز MCP ایرانی (iran-mcp). همه فقط‌خواندنی‌اند: جویا اطلاعات را می‌خواند و برای خرید یا رزرو شما را به خود سرویس می‌برد.</p>
          <div className="mb-6 flex flex-wrap gap-4 text-[13px]"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-lime" />اتصال زنده (آزمایشی)</span><span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#b3a797]" />آماده‌ی اتصال؛ در نمونه‌ها با داده‌ی نمونه</span></div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICE_GROUPS.map((g) => (
              <div key={g.title}>
                <b className="mb-2 block text-[14px] text-[#b3a797]">{g.title}</b>
                <ul className="flex flex-col gap-1.5">{g.items.map((s) => <li key={s.name} className="flex items-center gap-2 rounded-2xl bg-white/[0.06] px-3 py-2 text-[14px]"><span className={`size-2 shrink-0 rounded-full ${s.status === "live" ? "bg-lime" : "bg-[#b3a797]"}`} /><b>{s.name}</b><span className="truncate text-[12px] text-[#b3a797]">{s.use}</span></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="story" className="scroll-mt-16 py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-6 sm:px-10">
          <h2 className="font-display text-[30px] leading-tight sm:text-[36px]">از یک دستیار خرید لوازم خانگی شروع شد</h2>
          <p className="max-w-2xl text-[16px] leading-8 text-[#665c52]">خانه‌آرا یاد گرفت نیاز را از یک جمله بفهمد، از چند فروشگاه بگردد و با منبع و قیمت به‌روز جواب بدهد. جویا همان را برای همه‌ی نیازهای روزمره می‌خواهد.</p>
          <Link href="/" className="flex items-center gap-2 rounded-full border border-[#1a1714]/20 px-5 py-2.5 text-[14px]">دیدن خانه‌آرا<ArrowLeftIcon className="size-4" /></Link>
        </div>
      </section>
      <footer className="border-t border-[#1a1714]/10 py-6 text-center text-[12px] text-[#665c52]">جویا · نمونه‌ی اولیه. اطلاعات نمونه‌ها نمایشی است؛ حالت زنده از سرویس‌ها می‌خواند.</footer>
    </div>
  );
}
