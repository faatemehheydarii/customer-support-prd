import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, BellRingIcon, BookOpenIcon, BrainIcon, CheckIcon, CircleDotIcon, ClockIcon, HeartHandshakeIcon, LightbulbIcon, MapPinIcon, MessageSquareTextIcon, PlaneIcon, RecycleIcon, SearchIcon, ShieldCheckIcon, ShoppingBagIcon, SlidersHorizontalIcon, SparklesIcon, TagIcon, TicketIcon, UtensilsIcon, WrenchIcon } from "lucide-react";
import { HeroFlow } from "@/components/jooya/hero-flow";
import { HowStory } from "@/components/jooya/how-story";
import { JooyaSearch } from "@/demo/jooya/search-box";

// Jooya landing v2 (Ava, Dec 16): the pivot. Vision: a personal AI agent for everyday life; proof point: shopping.
// A real product page, not a demo-room page. Capabilities are marked live / testing / coming, and nothing in
// «مسیر پیش رو» is claimed as done.
export const metadata: Metadata = {
  title: "جویا — دستیار شخصی شما برای کارهای روزمره",
  description: "درخواست می‌کنید، جویا کار را پیش می‌برد: از پیدا کردن و مقایسه تا سبد، آدرس و پیگیری. به فارسی و با سرویس‌های ایرانی.",
  robots: { index: false },
};

const q = (s: string) => `/jooya/app?q=${encodeURIComponent(s)}`;
type Status = "live" | "testing" | "soon";
const STATUS: Record<Status, { label: string; dot: string }> = {
  live: { label: "فعال", dot: "bg-[#8fbf1f]" },
  testing: { label: "آزمایشی", dot: "bg-[#e0a43a]" },
  soon: { label: "در راه", dot: "bg-[#b3a797]" },
};
const CAPS: { icon: typeof ShoppingBagIcon; title: string; text: string; via: string; status: Status; ask?: string }[] = [
  { icon: ShoppingBagIcon, title: "خرید و مقایسه", text: "پیدا کردن، مقایسه‌ی قیمت از چند فروشگاه، و پیش بردن خرید تا ثبت سفارش.", via: "دیجی‌کالا، ترب", status: "live", ask: "کفش پیاده‌روی زنانه تا ۵ میلیون" },
  { icon: RecycleIcon, title: "فروش دست‌دوم", text: "قیمت بازار از آگهی‌های مشابه و متن آماده برای آگهی.", via: "دیوار", status: "live", ask: "یخچالم کهنه شده، می‌خوام بفروشمش" },
  { icon: MapPinIcon, title: "مکان، مسیر و آدرس", text: "جاهای نزدیک، فروشگاه‌های سر راه، آدرس روی نقشه.", via: "بلد", status: "live", ask: "کافه‌ی آرام نزدیک ونک" },
  { icon: PlaneIcon, title: "سفر و اقامت", text: "اقامتگاه با بودجه، مقصد و تعداد نفر.", via: "جاباما", status: "testing", ask: "ویلا شمال برای آخر هفته" },
  { icon: UtensilsIcon, title: "غذا", text: "رستوران‌های باز با بودجه و محدوده‌ی شما.", via: "اسنپ‌فود", status: "testing", ask: "پیتزا تا ۵۰۰ هزار تومن" },
  { icon: TicketIcon, title: "سرگرمی و رویداد", text: "کنسرت، تئاتر، نمایشگاه و سانس سینما.", via: "تیوال، سینماتیکت", status: "soon" },
  { icon: BookOpenIcon, title: "کتاب و فیلم", text: "پیدا کردن کتاب و فیلم و جای خریدن یا دیدنش.", via: "فیدیبو، طاقچه، فیلیمو", status: "soon" },
  { icon: WrenchIcon, title: "خدمات روزمره", text: "نوبت پزشک، تعمیرکار، کارهای خانه.", via: "در حال بررسی", status: "soon" },
];
const SAMPLES = [
  { who: "نیلوفر", title: "یک کفش راحت برای پیاده‌روی", ask: "یه کفش پیاده‌روی زنانه می‌خوام، تا ۵ میلیون", steps: ["سایز را می‌پرسد", "۳ گزینه از ۳ فروشگاه، در بودجه", "مقایسه با هم‌قیمت‌ها", "سبد، آدرس روی نقشه، پرداخت با تأیید نیلوفر"], tag: "خرید" },
  { who: "کامران", title: "یخچال قدیمی را می‌فروشد", ask: "یخچالم کهنه شده، می‌خوام بفروشمش", steps: ["برند و سال کارکرد را می‌پرسد", "قیمت بازار از آگهی‌های مشابه دیوار", "متن آگهی آماده، قابل ویرایش", "کپی و رفتن به ثبت آگهی"], tag: "فروش دست‌دوم" },
  { who: "مینا", title: "کفش‌فروشی سر راه خانه", ask: "کفش فروشی در مسیر آزادی تا شهرک غرب", steps: ["دو سر مسیر را روی نقشه پیدا می‌کند", "فروشگاه‌های نزدیک همین مسیر", "آدرس و جای هر کدام روی نقشه"], tag: "مسیر" },
];

export default function JooyaLandingV2() {
  return (
    <div className="min-h-dvh bg-[#f3ede3] text-[#1a1714]">
      {/* header: a product header, nothing about demos */}
      <header className="sticky top-0 z-40 border-b border-[#1a1714]/10 bg-[#f3ede3]/85 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-7 px-6 py-3 sm:px-10">
          <Link href="/jooya/new" className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-[12px] bg-[#1a1714] text-lime"><SearchIcon className="size-[18px]" strokeWidth={2.6} /></span><b className="font-display text-[24px] leading-none">جویا</b></Link>
          <span className="hidden gap-6 text-[14px] text-[#665c52] md:flex"><a href="#how" className="hover:text-[#1a1714]">چطور کار می‌کند</a><a href="#can" className="hover:text-[#1a1714]">چه کارهایی</a><a href="#samples" className="hover:text-[#1a1714]">نمونه‌ها</a><a href="#next" className="hover:text-[#1a1714]">مسیر پیش رو</a></span>
          <Link href="/jooya/app" className="ms-auto flex items-center gap-2 rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea]">امتحان جویا<ArrowLeftIcon className="size-4" /></Link>
        </nav>
      </header>

      {/* 1. hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-12 sm:px-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:pt-16">
        <div className="flex min-w-0 flex-col gap-6">
          <span className="flex w-fit items-center gap-2 rounded-full bg-[#1a1714]/[0.06] px-3.5 py-1.5 text-[13px]"><span className="size-2 rounded-full bg-[#8fbf1f]" />نسخه‌ی اولیه · قابل امتحان</span>
          <h1 className="font-display text-[44px] leading-[1.2] sm:text-[60px]">دستیار شخصی شما<br />برای کارهای روزمره</h1>
          <p className="max-w-xl text-[18px] leading-9 text-[#4a423a]">درخواست می‌کنید، <b className="bg-lime px-1">جویا کار را پیش می‌برد.</b> می‌پرسد، می‌گردد، مقایسه می‌کند و قدم‌ها را تا آخر جلو می‌برد. قدم‌های حساس، مثل پرداخت، همیشه با خود شماست.</p>
          <JooyaSearch chips="shop" />
          <span className="text-[13px] text-[#8a7d6d]">بدون ثبت‌نام. شروع با خرید؛ بقیه‌ی کارهای روزمره قدم‌به‌قدم اضافه می‌شوند.</span>
        </div>
        <HeroFlow />
      </section>

      {/* 2. problem */}
      <section className="border-t border-[#1a1714]/10 bg-[#fbf8f3] py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 sm:px-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="text-[14px] font-bold text-[#8a7d6d]">مسئله</span>
            <h2 className="font-display text-[34px] leading-tight sm:text-[42px]">نیازها یکی‌یکی‌اند،<br />ولی جوابشان پخش است</h2>
            <p className="max-w-lg text-[17px] leading-8 text-[#4a423a]">برای یک شب معمولی باید چند اپ را باز کنید، هر کدام را جدا جستجو کنید، قیمت‌ها را کنار هم بگذارید و قدم‌ها را دستی جلو ببرید. ابزارهای هوشمندی که این کارها را انجام می‌دهند هم هست، ولی راه انداختن و وصل کردنشان کار هر کسی نیست.</p>
          </div>
          <div className="relative">
            <ul className="grid grid-cols-2 gap-3">
              {[["کفش برای مهمانی", "اپ فروشگاه", ShoppingBagIcon], ["شام نزدیک خانه", "اپ غذا", UtensilsIcon], ["مسیر و پارکینگ", "اپ نقشه", MapPinIcon], ["بلیت تئاتر", "سایت بلیت", TicketIcon]].map(([t, a, I]) => {
                const Icon = I as typeof ShoppingBagIcon;
                return <li key={t as string} className="flex flex-col gap-2 rounded-[24px] bg-[#f3ede3] p-4"><Icon className="size-5 text-[#8a7d6d]" /><b className="text-[15px]">{t as string}</b><span className="w-fit rounded-full bg-[#1a1714]/[0.06] px-2.5 py-0.5 text-[12px] text-[#665c52]">{a as string}</span></li>;
              })}
            </ul>
            <div className="mt-4 flex items-center gap-3 rounded-[24px] bg-[#1a1714] p-4 text-[#f7f2ea]">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-lime text-[#1a1714]"><SearchIcon className="size-5" strokeWidth={2.6} /></span>
              <span className="text-[15px] leading-7"><b>با جویا:</b> همه را در یک گفتگو می‌گویید.</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. how it works */}
      <section id="how" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">جویا چطور کار می‌کند؟</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">درخواست ← اتصال ← انجام کار</h2>
          <HowStory />
        </div>
      </section>

      {/* 4. what it can do */}
      <section id="can" className="scroll-mt-16 border-t border-[#1a1714]/10 bg-[#fbf8f3] py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[14px] font-bold text-[#8a7d6d]">چه کارهایی می‌تواند انجام دهد؟</span>
              <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">از خرید شروع کرده‌ایم</h2>
            </div>
            <span className="flex flex-wrap gap-4 text-[13px]">{(Object.keys(STATUS) as Status[]).map((s) => <span key={s} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-full ${STATUS[s].dot}`} />{STATUS[s].label}</span>)}</span>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CAPS.map((c) => {
              const body = (
                <>
                  <span className="flex items-center justify-between"><span className={`flex size-10 items-center justify-center rounded-full ${c.status === "soon" ? "bg-[#1a1714]/[0.07] text-[#8a7d6d]" : "bg-[#1a1714] text-lime"}`}><c.icon className="size-5" /></span><span className="flex items-center gap-1.5 text-[12px] text-[#665c52]"><span className={`size-2 rounded-full ${STATUS[c.status].dot}`} />{STATUS[c.status].label}</span></span>
                  <b className="text-[17px]">{c.title}</b>
                  <span className="text-[14px] leading-7 text-[#4a423a]">{c.text}</span>
                  <span className="mt-auto flex items-center justify-between pt-2 text-[12px] text-[#8a7d6d]">{c.via}{c.ask && <span className="flex items-center gap-1 font-bold text-[#1a1714]">امتحان<ArrowLeftIcon className="size-3.5" /></span>}</span>
                </>
              );
              const cls = `flex h-full flex-col gap-2 rounded-[26px] p-5 ${c.status === "soon" ? "border border-dashed border-[#1a1714]/20" : "bg-[#f3ede3] transition hover:-translate-y-0.5 hover:shadow-md"}`;
              return <li key={c.title}>{c.ask ? <Link href={q(c.ask)} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
            })}
          </ul>
        </div>
      </section>

      {/* 5. samples you can try */}
      <section id="samples" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">نمونه تجربه‌ها</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">همین‌ها را خودتان امتحان کنید</h2>
          <p className="mb-8 mt-2 max-w-2xl text-[16px] leading-8 text-[#665c52]">هر نمونه یک موقعیت واقعی است. دکمه را بزنید تا همان جمله در جویا پرسیده شود و جواب از سرویس‌های واقعی بیاید.</p>
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {SAMPLES.map((s) => (
              <li key={s.who} className="flex flex-col gap-4 rounded-[28px] bg-[#fbf8f3] p-6 shadow-sm">
                <span className="w-fit rounded-full bg-lime px-3 py-1 text-[12px] font-bold">{s.tag}</span>
                <b className="text-[19px] leading-8">{s.who}: {s.title}</b>
                <span className="w-fit rounded-[18px] rounded-ee-md bg-[#1a1714] px-4 py-2.5 text-[14px] leading-7 text-[#f7f2ea]">«{s.ask}»</span>
                <ol className="flex flex-col gap-2 text-[14px]">{s.steps.map((t) => <li key={t} className="flex items-start gap-2"><CheckIcon className="mt-1 size-4 shrink-0 text-[#8fbf1f]" strokeWidth={3} />{t}</li>)}</ol>
                <Link href={q(s.ask)} className="mt-auto flex w-fit items-center gap-2 rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea]">همین را بپرس<ArrowLeftIcon className="size-4" /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. the difference */}
      <section className="bg-[#1a1714] py-20 text-[#f7f2ea]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#b3a797]">تفاوت جویا</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">کار را جلو می‌برد،<br />نه فقط جواب می‌دهد</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-[28px] bg-white/[0.05] p-6">
              <span className="flex items-center gap-2 text-[14px] text-[#b3a797]"><MessageSquareTextIcon className="size-5" />یک جواب متنی</span>
              <p className="rounded-[20px] bg-white/[0.06] p-4 text-[15px] leading-8 text-[#d8cfc2]">برای خرید کفش پیاده‌روی بهتر است به سایت‌های فروش سر بزنید، فیلتر سایز و قیمت را بزنید و نظرهای خریداران را بخوانید…</p>
              <span className="text-[13px] text-[#8a7d6d]">بقیه‌ی کار با خود شماست.</span>
            </div>
            <div className="flex flex-col gap-3 rounded-[28px] bg-lime p-6 text-[#1a1714]">
              <span className="flex items-center gap-2 text-[14px] font-bold"><SearchIcon className="size-5" />جویا</span>
              <ul className="flex flex-col gap-2 text-[15px]">
                {["سایز را پرسید", "۳ کفش در بودجه از ۳ فروشگاه آورد", "با هم‌قیمت‌ها مقایسه کرد", "سبد، آدرس و ارسال را آماده کرد", "فقط پرداخت را برای شما گذاشت"].map((t) => <li key={t} className="flex items-center gap-2 rounded-2xl bg-[#1a1714]/[0.07] px-3.5 py-2"><CheckIcon className="size-4" strokeWidth={3} />{t}</li>)}
              </ul>
            </div>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [SparklesIcon, "یک گفتگو، چند سرویس", "لازم نیست بدانید کدام اپ یا ابزار؛ اتصال‌ها با جویاست."],
              [CircleDotIcon, "قبل از نتیجه می‌پرسد", "اگر چیزی کم باشد، سؤال کوتاه و دقیق، نه حدس."],
              [ShieldCheckIcon, "تصمیم نهایی با شما", "پرداخت و هر قدم حساس با تأیید خودتان."],
              [HeartHandshakeIcon, "فارسی و بومی", "سرویس‌ها، قیمت‌ها و زبانی که هر روز با آن کار دارید."],
            ].map(([I, t, d]) => {
              const Icon = I as typeof SparklesIcon;
              return <li key={t as string} className="flex flex-col gap-2"><Icon className="size-6 text-lime" /><b className="text-[17px]">{t as string}</b><span className="text-[14px] leading-7 text-[#b3a797]">{d as string}</span></li>;
            })}
          </ul>
        </div>
      </section>

      {/* 7. what's next: clearly not done yet */}
      <section id="next" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">مسیر پیش رو</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">دستیاری که کم‌کم شما را می‌شناسد</h2>
          <p className="mt-2 max-w-2xl text-[16px] leading-8 text-[#665c52]">این‌ها هنوز در نسخه‌ی فعلی نیستند و قدم‌به‌قدم ساخته می‌شوند. اصل ما: هر چیزی که جویا از شما می‌داند، خودتان ببینید و بتوانید عوضش کنید.</p>
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Stage when="الان" tone="now" items={[[MessageSquareTextIcon, "گفتگو به فارسی با متن و صدا"], [CircleDotIcon, "سؤال‌های تکمیلی قبل از نتیجه"], [ShoppingBagIcon, "خرید تا ثبت سفارش (نسخه‌ی نمایشی)"], [RecycleIcon, "قیمت بازار و متن آگهی دیوار"]]} />
            <Stage when="قدم بعد" tone="next" items={[[ClockIcon, "ورود و تاریخچه‌ی گفتگوها"], [SlidersHorizontalIcon, "پروفایل ترجیحات: قیمت، کیفیت و دوام، تخفیف واقعی، تأیید قبل از هر اقدام"], [LightbulbIcon, "«چرا این پیشنهاد؟» بر اساس داده‌ی واقعی محصول"], [BrainIcon, "حافظه‌ای که خودتان می‌بینید، اصلاح یا پاک می‌کنید"]]} />
            <Stage when="بعدتر" tone="later" items={[[BellRingIcon, "پیشنهاد به‌موقع، فقط با اجازه‌ی شما"], [TagIcon, "پیدا کردن تخفیف‌های واقعی"], [RecycleIcon, "فروش، اهدا و استفاده‌ی دوباره از کالا"], [TicketIcon, "رویدادها، کتاب و فیلم، خدمات"]]} />
          </div>
          <div className="mt-6 flex flex-col gap-3 rounded-[28px] bg-[#fbf8f3] p-6 sm:flex-row sm:items-center">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#1a1714] text-lime"><SlidersHorizontalIcon className="size-5" /></span>
            <span className="flex-1 text-[15px] leading-7"><b>پروفایل ترجیحات، این شکلی:</b> چند انتخاب ساده که هر وقت بخواهید عوضشان می‌کنید.</span>
            <span className="flex flex-wrap gap-2 text-[13px]">{["اولویت با قیمت مناسب", "کیفیت و دوام مهم‌تر است", "تخفیف‌های واقعی را دنبال کن", "قبل از هر اقدام بپرس"].map((t, i) => <span key={t} className={`rounded-full px-3 py-1.5 ${i % 2 ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.07]"}`}>{t}</span>)}</span>
          </div>
        </div>
      </section>

      {/* 8. start */}
      <section className="px-6 pb-20 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-[40px] bg-[#1a1714] px-6 py-16 text-center text-[#f7f2ea]">
          <h2 className="font-display text-[34px] leading-tight sm:text-[46px]">یک کار امروزتان را<br />به جویا بسپارید</h2>
          <p className="max-w-lg text-[16px] leading-8 text-[#b3a797]">بدون ثبت‌نام. از خرید شروع کنید، یا هر چیزی که امروز لازم دارید.</p>
          <div className="w-full max-w-2xl text-start"><JooyaSearch chips="shop" dark /></div>
        </div>
      </section>

      <footer className="border-t border-[#1a1714]/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-[13px] text-[#665c52] sm:flex-row sm:items-center sm:px-10">
          <span className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-[9px] bg-[#1a1714] text-lime"><SearchIcon className="size-3.5" strokeWidth={2.8} /></span><b className="text-[#1a1714]">جویا</b> · نسخه‌ی اولیه</span>
          <span className="sm:ms-auto">قیمت‌ها و موجودی از خود سرویس‌ها خوانده می‌شوند. سفارش و پرداخت در این نسخه نمایشی‌اند.</span>
        </div>
      </footer>
    </div>
  );
}

function Stage({ when, tone, items }: { when: string; tone: "now" | "next" | "later"; items: [typeof ClockIcon, string][] }) {
  return (
    <div className={`flex flex-col gap-3 rounded-[28px] p-6 ${tone === "now" ? "bg-[#1a1714] text-[#f7f2ea]" : tone === "next" ? "bg-[#fbf8f3] ring-2 ring-lime" : "border border-dashed border-[#1a1714]/20"}`}>
      <span className={`w-fit rounded-full px-3 py-1 text-[13px] font-bold ${tone === "now" ? "bg-lime text-[#1a1714]" : tone === "next" ? "bg-lime" : "bg-[#1a1714]/[0.07]"}`}>{when}</span>
      <ul className="flex flex-col gap-2.5 text-[15px] leading-7">{items.map(([I, t]) => <li key={t} className="flex items-start gap-2.5"><I className={`mt-1 size-4 shrink-0 ${tone === "now" ? "text-lime" : "text-[#8a7d6d]"}`} />{t}</li>)}</ul>
    </div>
  );
}
