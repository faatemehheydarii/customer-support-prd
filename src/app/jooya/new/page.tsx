import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon, BrainIcon, CakeIcon, CheckIcon, ChevronDownIcon, CoffeeIcon, DatabaseIcon, GiftIcon, HandIcon, LockIcon, MapPinIcon, MessageSquareTextIcon, PlaneIcon, RecycleIcon, SearchIcon, ShieldCheckIcon, ShoppingBagIcon, SlidersHorizontalIcon, TicketIcon, UtensilsIcon, WrenchIcon, XIcon } from "@/components/icons/jooya-icons";
import { HeroFilm } from "@/components/jooya/hero-film";
import { HScroll } from "@/components/jooya/hscroll";
import { HowStory } from "@/components/jooya/how-story";
import { JooyaSearch } from "@/demo/jooya/search-box";

// Jooya landing v3 (Ava, Dec 17), after the UX review: outcome before features, one strong multi-service story,
// what is real and what is demo said plainly, trust and control as its own section, FAQ. What is built in this
// release (history and preferences on the device, planning several needs, reasons beside results, Bale) is shown as
// available now, not as roadmap.
export const metadata: Metadata = {
  title: "جویا | دستیار هوشمند برای کارهای روزمره",
  description: "نیازتان را به زبان خودتان بگویید. جویا به سرویس‌های ایرانی وصل می‌شود، اطلاعات را جمع و مقایسه می‌کند و قدم‌های بعدی را جلو می‌برد؛ با تأیید خودتان.",
  robots: { index: false },
};

const q = (s: string) => `/jooya/app?q=${encodeURIComponent(s)}`;
const BIRTHDAY = "تولد سارا پنج‌شنبه‌ست؛ یه کادو تا ۲ میلیون و یه شام دنج نزدیک ونک";
type Status = "live" | "testing" | "soon";
const STATUS: Record<Status, { label: string; dot: string }> = {
  live: { label: "قابل امتحان", dot: "bg-[#8fbf1f]" },
  testing: { label: "آزمایشی", dot: "bg-[#e0a43a]" },
  soon: { label: "در نقشه‌ی راه", dot: "bg-[#b3a797]" },
};
const SERVICES: [string, string, string][] = [
  ["دیجی‌کالا", "خرید", "bg-[#f2a7b6]"], ["ترب", "مقایسه‌ی قیمت", "bg-lime"], ["دیوار", "دست‌دوم", "bg-[#f4b183]"], ["بلد", "مکان و مسیر", "bg-[#9cc8f0]"],
  ["نشان", "نقشه", "bg-[#c9e3a8]"], ["جاباما", "اقامت · آزمایشی", "bg-[#e9d7a6]"], ["اسنپ‌فود", "غذا · آزمایشی", "bg-[#f2c1a6]"], ["گنجور", "فال حافظ", "bg-[#d9ccb8]"], ["بله", "گفتگو در پیام‌رسان", "bg-[#a8d5c9]"],
];
const CAPS: { icon: typeof ShoppingBagIcon; title: string; via: string; status: Status; ask?: string; get: string; real: [string, boolean][] }[] = [
  { icon: ShoppingBagIcon, title: "پیدا کردن و مقایسه‌ی کالا از چند فروشگاه", via: "دیجی‌کالا، ترب", status: "live", ask: "کفش پیاده‌روی زنانه تا ۵ میلیون", get: "قبل از گشتن نوع و سایز را می‌پرسد، فقط چیزهای در بودجه را می‌آورد و کنار هر گزینه می‌گوید چرا خوب است.", real: [["قیمت و موجودی، از خود فروشگاه", true], ["مقایسه و دلیل پیشنهاد", true], ["سبد، آدرس و پرداخت", false]] },
  { icon: RecycleIcon, title: "تخمین قیمت بازار و آماده کردن آگهی فروش", via: "دیوار", status: "live", ask: "یخچالم کهنه شده، می‌خوام بفروشمش", get: "برند و سال کارکرد را می‌پرسد، از آگهی‌های مشابه بازه‌ی قیمت می‌دهد و عنوان و متن آگهی را آماده می‌کند.", real: [["قیمت از آگهی‌های واقعی", true], ["متن آگهی، آماده‌ی کپی", true], ["ثبت آگهی (با شماره‌ی خودتان در دیوار)", false]] },
  { icon: CakeIcon, title: "برنامه‌ریزی چند کار با هم", via: "دیجی‌کالا، ترب، بلد", status: "live", ask: BIRTHDAY, get: "تولد، مهمانی یا یک قرار: کادو، جای شام و برنامه‌ی بعدش را یک‌جا می‌پرسد و در یک برنامه‌ی کوتاه می‌چیند.", real: [["کادو و مکان‌ها از سرویس‌ها", true], ["همه روی یک نقشه", true], ["رزرو میز", false]] },
  { icon: MapPinIcon, title: "پیدا کردن جاهای مناسب در محدوده یا مسیر شما", via: "بلد، نشان", status: "live", ask: "کافه‌ی آرام نزدیک ونک", get: "سینما، داروخانه، کافه یا فروشگاه، نزدیک شما یا سر راهتان، روی نقشه.", real: [["مکان‌ها و امتیازها", true], ["نقشه و مسیر روی نقشه", true]] },
  { icon: PlaneIcon, title: "پیدا کردن اقامتگاه متناسب با بودجه و تاریخ", via: "جاباما", status: "testing", ask: "ویلا شمال برای آخر هفته", get: "مقصد، تاریخ و تعداد نفر را از جمله‌تان می‌فهمد و قیمت کل و هر شب را نشان می‌دهد.", real: [["اقامتگاه‌ها و قیمت‌ها", true], ["رزرو", false]] },
  { icon: UtensilsIcon, title: "پیدا کردن غذا و رستوران باز در محدوده و بودجه", via: "اسنپ‌فود", status: "testing", ask: "پیتزا تا ۵۰۰ هزار تومن", get: "رستوران‌های باز که به محدوده‌ی شما می‌فرستند؛ اگر چیزی در بودجه نبود، همین را می‌گوید.", real: [["رستوران و قیمت غذا", true], ["سفارش", false]] },
  { icon: TicketIcon, title: "رویداد، کتاب و فیلم", via: "تیوال، فیدیبو، فیلیمو", status: "soon", get: "کنسرت و تئاتر، کتاب و فیلم و جای خریدن یا دیدنش.", real: [] },
  { icon: WrenchIcon, title: "خدمات روزمره", via: "در حال بررسی", status: "soon", get: "نوبت، تعمیرکار و کارهای خانه.", real: [] },
];
const FAQ: [string, string][] = [
  ["جویا دقیقاً چه کاری انجام می‌دهد؟", "نیازتان را به زبان خودتان می‌گیرد، اگر چیزی کم باشد یک سؤال کوتاه می‌پرسد، از سرویس‌های ایرانی اطلاعات را جمع و مقایسه می‌کند و قدم بعد را آماده می‌کند؛ مثل متن آگهی یا یک برنامه‌ی کوتاه."],
  ["آیا به سرویس‌های ایرانی وصل است؟", "بله. قیمت و موجودی از دیجی‌کالا و ترب، آگهی‌ها از دیوار، مکان‌ها از بلد و نقشه از نشان خوانده می‌شود. جاباما و اسنپ‌فود آزمایشی‌اند. فهرست کامل بالای همین صفحه است."],
  ["آیا خرید را به‌جای من انجام می‌دهد؟", "نه. در این نسخه جویا گزینه را پیدا می‌کند و مراحل را تا آماده شدن سفارش نشان می‌دهد، ولی سبد، پرداخت و ثبت سفارش نمایشی‌اند. هر کار حساس فقط با تأیید خودتان انجام می‌شود."],
  ["باید ثبت‌نام کنم؟", "نه. بدون ثبت‌نام می‌پرسید و جواب می‌گیرید. ورود فعلاً آزمایشی است و تاریخچه و ترجیحات روی همین دستگاه می‌مانند."],
  ["اطلاعات و تاریخچه‌ی من کجا نگه داشته می‌شود؟", "تاریخچه و ترجیحات فقط روی همین دستگاه (مرورگر شما) است. پیام و عکس برای همان جواب خوانده می‌شود و جویا آن‌ها را روی سرور نگه نمی‌دارد. از منوی حساب، «آنچه جویا از من می‌داند» را ببینید یا همه را پاک کنید."],
  ["اگر یک سرویس در دسترس نباشد چه می‌شود؟", "جویا همین را می‌گوید و حدس نمی‌زند. برای غذا اگر رستوران بازی نبود، جاهای نزدیک را روی نقشه نشان می‌دهد."],
  ["قیمت‌ها چقدر به‌روزند؟", "همان لحظه‌ای که می‌پرسید از سرویس خوانده می‌شوند و منبع هر نتیجه کنارش نوشته شده. قیمت ممکن است در صفحه‌ی خود فروشگاه عوض شده باشد؛ قبل از خرید آنجا را ببینید."],
];

const SAMPLES = [
  { tag: "انتخاب بهتر", icon: ShoppingBagIcon, ask: "یه کفش پیاده‌روی زنانه می‌خوام، تا ۵ میلیون", steps: ["نوع و سایز را می‌پرسد (یا از ترجیحات شما برمی‌دارد)", "۳ گزینه در بودجه از دو فروشگاه", "کنار هر کدام: ارزان‌ترین، بیشترین امتیاز"] },
  { tag: "کار چندمرحله‌ای", icon: RecycleIcon, ask: "یخچالم کهنه شده، می‌خوام بفروشمش", steps: ["برند و سال کارکرد را می‌پرسد", "بازه‌ی قیمت از آگهی‌های مشابه دیوار", "عنوان و متن آگهی، با دکمه‌ی کپی جدا"] },
  { tag: "هماهنگی چند سرویس", icon: CakeIcon, ask: BIRTHDAY, steps: ["کادو، شام و بعدش را یک‌جا می‌پرسد", "کادو از فروشگاه‌ها، مکان‌ها از بلد", "یک برنامه با دلیل، روی یک نقشه"] },
  { tag: "سفر کوتاه", icon: MapPinIcon, ask: "ویلا شمال برای آخر هفته", steps: ["تاریخ و تعداد نفر را می‌پرسد", "اقامتگاه‌ها با قیمت هر شب (آزمایشی)", "کنار هر کدام: در بودجه، بیشترین امتیاز"] },
];

export default function JooyaLanding() {
  return (
    <div className="min-h-dvh bg-[#f3ede3] text-[#1a1714]">
      <header className="sticky top-0 z-40 border-b border-[#1a1714]/10 bg-[#f3ede3]/85 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-7 px-6 py-3 sm:px-10">
          <Link href="/jooya/new" className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-[12px] bg-[#1a1714] text-lime"><SearchIcon className="size-[18px]" strokeWidth={2.6} /></span><b className="font-display text-[24px] leading-none">جویا</b></Link>
          <span className="hidden gap-6 text-[14px] text-[#665c52] md:flex"><a href="#how" className="hover:text-[#1a1714]">چطور کار می‌کند</a><a href="#can" className="hover:text-[#1a1714]">چه کارهایی</a><a href="#trust" className="hover:text-[#1a1714]">شفافیت</a><a href="#faq" className="hover:text-[#1a1714]">سؤال‌ها</a></span>
          <Link href="/jooya/app" className="ms-auto flex items-center gap-2 rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea]">شروع با جویا<ArrowLeftIcon className="size-4" /></Link>
        </nav>
      </header>

      {/* 1. hero */}
      <section className="jy-soft relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 pb-16 pt-12 sm:px-10 lg:min-h-[calc(100dvh-65px)] lg:grid-cols-[minmax(0,1fr)_560px] lg:py-10">
          <div className="flex min-w-0 flex-col gap-6 lg:gap-[2.6dvh]">
            <span className="flex w-fit items-center gap-2 rounded-full bg-[#1a1714]/[0.06] px-3.5 py-1.5 text-[13px]"><span className="size-2 rounded-full bg-[#8fbf1f]" />نسخه‌ی اولیه · قابل امتحان</span>
            <h1 className="font-display text-[40px] leading-[1.25] sm:text-[54px] lg:text-[clamp(36px,6.4dvh,56px)]">از گفتن نیازتان<br />تا انجام کار،<br /><span className="bg-[linear-gradient(transparent_62%,var(--lime)_62%)]">با یک دستیار.</span></h1>
            <p className="max-w-xl text-[18px] leading-9 text-[#4a423a] lg:text-[clamp(15px,2.3dvh,18px)] lg:leading-[1.9]">جویا به سرویس‌های مختلف وصل می‌شود، اطلاعات را برایتان جمع و مقایسه می‌کند و قدم‌های بعدی را جلو می‌برد؛ با کنترل و تأیید خودتان.</p>
            <ul className="flex flex-wrap gap-2 text-[13px]">{["بدون ثبت‌نام", "فارسی و بومی", "وصل به سرویس‌های ایرانی"].map((t) => <li key={t} className="flex items-center gap-1.5 rounded-full bg-[#fbf8f3] px-3 py-1.5 shadow-sm"><CheckIcon className="size-3.5 text-[#8fbf1f]" strokeWidth={3} />{t}</li>)}</ul>
            <JooyaSearch chips="shop" />
          </div>
          {/* the whole film and its caption fit the first screen with room below (Ava, Dec 17) */}
          <div className="jf-fit flex flex-col items-center gap-2">
            <HeroFilm />
            <Link href={q(BIRTHDAY)} className="flex items-center gap-1 text-[12px] text-[#8a7d6d] hover:text-[#1a1714]">نمونه با داده‌ی فرضی · همین را در جویا بپرسید<ArrowLeftIcon className="size-3.5" /></Link>
          </div>
        </div>
      </section>

      {/* 2. the services it works with */}
      <section aria-label="سرویس‌هایی که جویا با آن‌ها کار می‌کند" className="jy-band overflow-hidden py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 sm:px-10 lg:flex-row lg:items-center">
          <b className="shrink-0 text-[13px] font-extrabold leading-6 tracking-wide lg:w-56">با سرویس‌هایی که<br className="max-lg:hidden" /> هر روز با آن‌ها کار دارید</b>
          <div className="marquee min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_left,transparent,black_10%,black_90%,transparent)]">
            <ul className="marquee-track flex w-max gap-3" aria-hidden>
              {[...SERVICES, ...SERVICES].map(([n, r, c], i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-2xl bg-[#fbf8f3]/80 py-2 pe-4 ps-2 shadow-sm">
                  <span className={`flex size-9 items-center justify-center rounded-xl font-display text-[16px] ${c}`}>{n.slice(0, 1)}</span>
                  <span className="flex flex-col leading-5"><b className="text-[14px]">{n}</b><span className="text-[11px] text-[#665c52]">{r}</span></span>
                </li>
              ))}
            </ul>
            <p className="sr-only">{SERVICES.map((s) => `${s[0]} (${s[1]})`).join("، ")}</p>
          </div>
        </div>
      </section>

      {/* 3. problem */}
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 sm:px-10 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col gap-4">
                        <h2 className="font-display text-[34px] leading-tight sm:text-[42px]">برای هر کار یک اپ؛<br />برای رسیدن به نتیجه، چند مرحله</h2>
            <p className="max-w-lg text-[17px] leading-8 text-[#4a423a]">خرید، فروش یک وسیله، پیدا کردن جای شام یا یک برنامه‌ی ساده؛ هر کدام سرویس جدایی دارد و کنار هم گذاشتنشان با خود شماست. ابزارهای هوشمند امروز می‌توانند از سرویس‌ها استفاده کنند، ولی وصل کردنشان برای کار روزمره هنوز ساده نیست.</p>
            <p className="max-w-lg rounded-[22px] bg-[#1a1714] p-5 text-[16px] leading-8 text-[#f7f2ea]"><b className="text-lime">جویا</b> این مسیر پراکنده را یک گفتگو می‌کند.</p>
          </div>
          <ol className="flex flex-col gap-3">
            {[
              ["باید بدانید برای هر کار سراغ کدام سرویس بروید.", ["دیجی‌کالا؟", "ترب؟", "دیوار؟", "بلد؟"], "جویا خودش سرویس مناسب را انتخاب می‌کند."],
              ["جواب‌ها را دستی کنار هم می‌گذارید.", ["۵ تب باز", "قیمت‌ها جدا", "نقشه جدا"], "نتیجه‌ها یک‌جا، مقایسه‌شده، با منبع."],
              ["قدم‌های بعدی را خودتان هماهنگ می‌کنید.", ["کادو", "جای شام", "بعدش؟"], "یک برنامه‌ی کوتاه، قدم‌به‌قدم، با تأیید شما."],
            ].map(([t, bits, fix], i) => (
              <li key={i} className="jy-edge flex flex-col gap-3 rounded-[26px] bg-[#fbf8f3] p-5 sm:flex-row sm:items-center">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1a1714]/[0.07] font-display text-[15px]">{(i + 1).toLocaleString("fa-IR")}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <b className="text-[16px] leading-7">{t as string}</b>
                  <span className="flex flex-wrap gap-1.5">{(bits as string[]).map((b, k) => <span key={b} className="rounded-full border border-dashed border-[#1a1714]/25 px-2.5 py-0.5 text-[12px] text-[#665c52]" style={{ rotate: `${(k % 2 ? 1 : -1) * 1.5}deg` }}>{b}</span>)}</span>
                </span>
                <span className="flex items-center gap-2 rounded-[10px] bg-[#1a1714]/[0.05] px-3 py-2 text-[13px] font-semibold sm:max-w-[220px]"><CheckIcon className="size-4 shrink-0 text-[#8fbf1f]" strokeWidth={3} />{fix as string}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. one request, several services, one result: a sideways story */}
      <section className="border-t border-[#1a1714]/10 bg-[#fbf8f3] py-16 lg:py-0" aria-labelledby="story-h">
        <HScroll label="یک درخواست، چند سرویس، یک نتیجه" head={
          <div className="mx-auto mb-8 w-full max-w-6xl px-6 sm:px-10 lg:mb-12">
            <h2 id="story-h" className="font-display text-[34px] leading-tight sm:text-[42px]">یک درخواست، چند سرویس، یک نتیجه</h2>
            <p className="mt-2 max-w-2xl text-[16px] leading-8 text-[#665c52]">همین حالا در جویا کار می‌کند. <span className="lg:hidden">ردیف را بکشید.</span><span className="max-lg:hidden">صفحه را پایین بیاورید؛ داستان به کنار می‌رود.</span></p>
          </div>
        }>
          <Panel n={1} title="می‌گویید" tone="dark"><span className="rounded-[18px] rounded-ee-md bg-[#f7f2ea] px-4 py-3 text-[15px] leading-7 text-[#1a1714]">«{BIRTHDAY}»</span><span className="text-[13px] text-[#b3a797]">با متن، صدا یا عکس؛ به زبان خودتان.</span></Panel>
          <Panel n={2} title="یک سؤال کوتاه، نه حدس"><span className="flex flex-wrap gap-1.5 text-[13px]">{["عطر", "کتاب", "گجت", "۴ نفر", "ایتالیایی"].map((c, i) => <span key={c} className={`rounded-full px-3 py-1 ${[0, 3, 4].includes(i) ? "bg-[#1a1714] text-[#f7f2ea]" : "bg-[#1a1714]/[0.06]"}`}>{c}</span>)}</span><span className="text-[13px] text-[#665c52]">هر چه برای جواب درست لازم است، یک‌جا در یک فرم کوچک.</span></Panel>
          <Panel n={3} title="کادو، از دو فروشگاه" icon={GiftIcon}><Mini rows={[["ادوپرفیوم گل‌ها", "۱٬۶۵۰٬۰۰۰", "ترب", true], ["ست هدیه‌ی عطر", "۱٬۹۸۰٬۰۰۰", "دیجی‌کالا", false]]} /><Why w={["در بودجه", "ارزان‌ترین"]} /></Panel>
          <Panel n={4} title="شام، نزدیک شما" icon={UtensilsIcon}><Mini rows={[["رستوران ایتالیایی ونک", "۸۰۰ متر · ۴٫۶", "بلد", true], ["پاستاخانه‌ی کوچک", "۱٫۹ کیلومتر · ۴٫۴", "بلد", false]]} /><Why w={["نزدیک‌تر از بقیه"]} /></Panel>
          <Panel n={5} title="بعدش، همان نزدیکی" icon={CoffeeIcon}><Mini rows={[["کافه‌ی حیاط", "۳۰۰ متر از رستوران", "بلد", true]]} /><span className="text-[13px] text-[#665c52]">همه روی یک نقشه.</span></Panel>
          <Panel n={6} title="یک برنامه، با دلیل" tone="dark"><ul className="flex flex-col gap-1.5 text-[14px]">{["کادو: ادوپرفیوم گل‌ها", "شام: رستوران ایتالیایی ونک", "بعدش: کافه‌ی حیاط"].map((t) => <li key={t} className="flex items-center gap-2"><CheckIcon className="size-4 text-lime" strokeWidth={3} />{t}</li>)}</ul><span className="flex items-center gap-1.5 text-[13px] text-[#b3a797]"><HandIcon className="size-4" />خرید و رزرو فقط با تأیید شما.</span><Link href={q(BIRTHDAY)} className="mt-auto flex w-fit items-center gap-2 rounded-full bg-lime px-4 py-2 text-[13px] font-bold text-[#1a1714]">همین را بپرسید<ArrowLeftIcon className="size-4" /></Link></Panel>
        </HScroll>
      </section>

      {/* 5. how it works */}
      <section id="how" className="scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">جویا چطور کار می‌کند؟</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">درخواست، اتصال، انجام کار</h2>
          <HowStory />
        </div>
      </section>

      {/* 6. what it can do: outcomes, honest status, open a row for the detail */}
      <section id="can" className="scroll-mt-16 border-t border-[#1a1714]/10 bg-[#fbf8f3] py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-[320px_1fr]">
          <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
            <span className="text-[14px] font-bold text-[#8a7d6d]">چه کارهایی می‌تواند انجام دهد؟</span>
            <h2 className="font-display text-[34px] leading-tight sm:text-[40px]">از خرید شروع کرده‌ایم</h2>
            <p className="text-[15px] leading-8 text-[#665c52]">هر ردیف را باز کنید تا ببینید چه چیزی واقعی است و چه چیزی هنوز نمایشی.</p>
            <span className="flex flex-col gap-2 text-[13px]">{(Object.keys(STATUS) as Status[]).map((s) => <span key={s} className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${STATUS[s].dot}`} />{STATUS[s].label}</span>)}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {CAPS.map((c, i) => (
              <li key={c.title}>
                <details className="group rounded-[24px] bg-[#f3ede3] transition open:bg-[#fffdf9] open:shadow-[0_18px_40px_-26px_rgba(26,23,20,.5)] [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-4 sm:p-5">
                    <span className={`flex size-11 shrink-0 items-center justify-center rounded-full ${c.status === "soon" ? "bg-[#1a1714]/[0.07] text-[#8a7d6d]" : "bg-[#1a1714] text-lime"}`}><c.icon className="size-5" /></span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5"><b className="text-[16px] leading-7">{c.title}</b><span className="text-[12px] text-[#8a7d6d]">{c.via}</span></span>
                    <span className="hidden items-center gap-1.5 text-[12px] text-[#665c52] sm:flex"><span className={`size-2 rounded-full ${STATUS[c.status].dot}`} />{STATUS[c.status].label}</span>
                    <ChevronDownIcon className="size-5 shrink-0 text-[#8a7d6d] transition group-open:rotate-180" />
                  </summary>
                  <div className="grid grid-cols-1 gap-4 px-5 pb-5 sm:grid-cols-[1fr_auto] sm:ps-[76px]">
                    <div className="flex flex-col gap-3">
                      <p className="text-[15px] leading-8 text-[#4a423a]">{c.get}</p>
                      {c.real.length > 0 && <ul className="flex flex-wrap gap-2 text-[12px]">{c.real.map(([t, ok]) => <li key={t} className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${ok ? "bg-[#1a1714]/[0.06]" : "border border-dashed border-[#1a1714]/25 text-[#665c52]"}`}>{ok ? <CheckIcon className="size-3.5 text-[#8fbf1f]" strokeWidth={3} /> : <span className="text-[11px]">نمایشی</span>}{t}</li>)}</ul>}
                      <span className="flex items-center gap-1.5 text-[12px] text-[#665c52] sm:hidden"><span className={`size-2 rounded-full ${STATUS[c.status].dot}`} />{STATUS[c.status].label}</span>
                    </div>
                    {c.ask && <Link href={q(c.ask)} className="flex h-fit w-fit items-center gap-2 self-end rounded-full bg-[#1a1714] px-4 py-2 text-[13px] font-bold text-[#f7f2ea]">امتحان کنید<ArrowLeftIcon className="size-4" /></Link>}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. samples: three abilities, a row to swipe */}
      <section id="samples" className="scroll-mt-16 overflow-hidden py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">نمونه تجربه‌ها</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">چهار کار، از همین امروز</h2>
        </div>
        <div className="marquee mt-8 overflow-hidden [mask-image:linear-gradient(to_left,transparent,black_6%,black_94%,transparent)]">
        <ul className="marquee-track marquee-slow flex w-max gap-4 py-2">
          {[...SAMPLES, ...SAMPLES].map((s, i) => (
            <li key={i} aria-hidden={i >= SAMPLES.length || undefined} className="jy-edge flex w-[min(82vw,360px)] shrink-0 flex-col gap-4 rounded-[28px] bg-[#fbf8f3] p-6 shadow-sm">
              <span className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-full bg-[#1a1714] text-lime"><s.icon className="size-4" /></span><b className="text-[15px]">{s.tag}</b></span>
              <span className="w-fit rounded-[18px] rounded-ee-md bg-[#1a1714] px-4 py-2.5 text-[14px] leading-7 text-[#f7f2ea]">«{s.ask}»</span>
              <ol className="flex flex-col gap-2 text-[14px] leading-7">{s.steps.map((t) => <li key={t} className="flex items-start gap-2"><CheckIcon className="mt-1.5 size-4 shrink-0 text-[#8fbf1f]" strokeWidth={3} />{t}</li>)}</ol>
              <Link href={q(s.ask)} tabIndex={i >= SAMPLES.length ? -1 : undefined} className="mt-auto flex w-fit items-center gap-2 self-end rounded-full bg-[#1a1714] px-5 py-2.5 text-[14px] font-bold text-[#f7f2ea]">همین را بپرسید<ArrowLeftIcon className="size-4" /></Link>
            </li>
          ))}
        </ul>
        </div>
      </section>

      {/* 8. the difference: a fair comparison with doing it yourself */}
      <section className="bg-[#1a1714] py-20 text-[#f7f2ea]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#b3a797]">چرا جویا؟</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">فقط اطلاعات پیدا نمی‌کند؛<br />مسیر رسیدن به نتیجه را ساده می‌کند</h2>
          <div className="mt-10 overflow-hidden rounded-[28px] ring-1 ring-white/10">
            <div className="grid grid-cols-2 bg-white/[0.04] text-[13px] font-bold"><span className="flex items-center gap-2 p-4 text-[#b3a797]"><XIcon className="size-4" />وقتی خودتان انجامش می‌دهید</span><span className="flex items-center gap-2 bg-lime/[0.12] p-4 text-lime"><SearchIcon className="size-4" />با جویا</span></div>
            {[
              ["باید بدانید سراغ کدام سرویس بروید", "نیازتان را به زبان خودتان می‌گویید"],
              ["نتیجه‌ها را از چند جا جمع می‌کنید", "اطلاعات از سرویس‌های وصل یک‌جا می‌آید"],
              ["خودتان گزینه‌ها را مقایسه می‌کنید", "بر اساس نیاز و بودجه‌ی شما مقایسه می‌شوند، با دلیل"],
              ["قدم‌های بعدی را دستی هماهنگ می‌کنید", "جویا قدم‌های قابل انجام را آماده می‌کند"],
              ["هر سرویس فقط تکه‌ای از کار را می‌بیند", "یک گفتگو برای چند سرویس"],
            ].map(([a, b]) => <div key={a} className="grid grid-cols-2 border-t border-white/10 text-[14px] leading-7 sm:text-[15px]"><span className="p-4 text-[#b3a797]">{a}</span><span className="bg-lime/[0.06] p-4">{b}</span></div>)}
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [MessageSquareTextIcon, "فارسی روزمره را می‌فهمد", "«یخچالمو می‌خوام بفروشم» یا «زیر ۳۰۰ تومن» را همان‌طور که می‌گویید."],
              [ShoppingBagIcon, "بازار ایران را می‌شناسد", "قیمت به تومان، از فروشگاه‌ها و آگهی‌هایی که هر روز می‌بینید."],
              [SlidersHorizontalIcon, "قبل از نتیجه می‌پرسد", "اگر چیزی کم باشد، یک فرم کوچک؛ نه حدس."],
              [ShieldCheckIcon, "تصمیم نهایی با شما", "خرید، رزرو و ثبت آگهی فقط با تأیید خودتان."],
            ].map(([I, t, d]) => { const Icon = I as typeof SearchIcon; return <li key={t as string} className="flex flex-col gap-2"><Icon className="size-6 text-lime" /><b className="text-[17px]">{t as string}</b><span className="text-[14px] leading-7 text-[#b3a797]">{d as string}</span></li>; })}
          </ul>
        </div>
      </section>

      {/* 9. trust and control: part of this version, not a promise */}
      <section id="trust" className="jy-soft scroll-mt-16 py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <h2 className="font-display text-[34px] leading-tight sm:text-[42px]">شما تصمیم می‌گیرید؛<br />جویا شفاف کار می‌کند</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="jy-edge jy-tint rounded-[28px] bg-[#fbf8f3] p-6">
              <b className="flex items-center gap-2 text-[17px]"><span className="flex size-10 items-center justify-center rounded-full bg-[#f3ede3]"><DatabaseIcon className="size-5" /></span>در این نسخه چه چیزی واقعی است؟</b>
              <table className="mt-4 w-full text-[14px]"><tbody>
                {[["پیدا کردن و مقایسه", "از خود سرویس", true], ["دلیل هر پیشنهاد", "از همان داده", true], ["متن آگهی دیوار", "آماده؛ ثبت با شما", true], ["سبد، آدرس و ارسال", "نمایشی", false], ["پرداخت و ثبت سفارش", "در این نسخه انجام نمی‌شود", false]].map(([a, b, ok]) => (
                  <tr key={a as string} className="border-t border-[#1a1714]/[0.07] first:border-0"><td className="py-2.5">{a as string}</td><td className="py-2.5 text-end"><span className={`rounded-full px-2.5 py-1 text-[12px] ${ok ? "bg-[#1a1714]/[0.06]" : "border border-dashed border-[#1a1714]/25 text-[#665c52]"}`}>{b as string}</span></td></tr>
                ))}
              </tbody></table>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                [SearchIcon, "منبع هر نتیجه پیداست", "اسم سرویس کنار هر گزینه است. قیمت همان لحظه خوانده می‌شود و ممکن است در صفحه‌ی فروشگاه عوض شده باشد."],
                [LockIcon, "اطلاعات شما روی دستگاه خودتان", "تاریخچه و ترجیحات در مرورگر شما می‌ماند. پیام و عکس برای همان جواب خوانده می‌شود و روی سرور جویا نمی‌ماند."],
                [BrainIcon, "ببینید جویا چه می‌داند", "از منوی حساب، «آنچه جویا از من می‌داند» را باز کنید؛ عوضش کنید یا با یک دکمه همه را پاک کنید."],
                [HandIcon, "قبل از پرداخت، تصمیم با شماست", "جویا گزینه را پیدا و مراحل را آماده می‌کند؛ هیچ پرداخت یا ثبتی بدون تأیید شما انجام نمی‌شود."],
              ].map(([I, t, d]) => { const Icon = I as typeof SearchIcon; return <div key={t as string} className="jy-tint flex flex-col gap-2 rounded-[24px] bg-[#fbf8f3] p-5"><span className="flex size-10 items-center justify-center rounded-full bg-[#f3ede3]"><Icon className="size-5" /></span><b className="text-[15px] leading-7">{t as string}</b><span className="text-[13px] leading-7 text-[#665c52]">{d as string}</span></div>; })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. what's next, short and in benefits */}
      <section className="border-t border-[#1a1714]/10 bg-[#fbf8f3] py-20">
        <div className="mx-auto max-w-6xl px-6 sm:px-10">
          <span className="text-[14px] font-bold text-[#8a7d6d]">مسیر پیش رو</span>
          <h2 className="mt-2 font-display text-[34px] leading-tight sm:text-[42px]">دستیاری که کم‌کم شما را می‌شناسد</h2>
          <ol className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Stage when="امروز" tone="now" text="درخواست را می‌فهمد، به سرویس‌ها وصل می‌شود و کار را جلو می‌برد." items={["گفتگو با متن، صدا و عکس؛ در سایت و در بله", "برنامه‌ریزی چند کار با هم، با دلیل هر پیشنهاد", "تاریخچه و ترجیحات روی دستگاه شما"]} />
            <Stage when="به‌زودی" tone="next" text="لازم نیست هر بار از اول توضیح بدهید." items={["حساب واقعی و تاریخچه در همه‌ی دستگاه‌ها", "پرداخت با درگاه، بعد از مجوزهای لازم", "رویداد، کتاب و فیلم"]} />
            <Stage when="بعدتر" tone="later" text="با اجازه‌ی شما، یک قدم جلوتر." items={["پیشنهاد به‌موقع، فقط اگر خودتان بخواهید", "پیدا کردن تخفیف‌های واقعی", "فروش یا اهدای وسیله‌ای که دیگر لازم ندارید"]} />
          </ol>
        </div>
      </section>

      {/* 11. FAQ */}
      <section id="faq" className="scroll-mt-16 py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-[320px_1fr]">
          <div className="flex flex-col gap-3"><span className="text-[14px] font-bold text-[#8a7d6d]">سؤال‌های رایج</span><h2 className="font-display text-[34px] leading-tight sm:text-[40px]">قبل از شروع</h2></div>
          <ul className="flex flex-col divide-y divide-[#1a1714]/10 border-y border-[#1a1714]/10">
            {FAQ.map(([qq, a]) => (
              <li key={qq}>
                <details className="group py-1 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-bold leading-7">{qq}<span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1a1714]/[0.06] transition group-open:rotate-45 group-open:bg-lime">+</span></summary>
                  <p className="pb-5 pe-12 text-[15px] leading-8 text-[#4a423a]">{a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 12. start */}
      <section className="px-6 pb-20 sm:px-10">
        <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 overflow-hidden rounded-[40px] bg-[#1a1714] px-6 py-16 text-center text-[#f7f2ea]">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_70%_at_50%_0%,rgb(200_245_96/0.16),transparent_70%)]" />
          <h2 className="relative font-display text-[34px] leading-tight sm:text-[46px]">اولین درخواستتان را<br />از جویا بپرسید</h2>
          <p className="relative max-w-lg text-[16px] leading-8 text-[#b3a797]">بدون ثبت‌نام، یکی از کارهای فعلی جویا را امتحان کنید.</p>
          <div className="relative w-full max-w-2xl text-start"><JooyaSearch chips="shop" dark /></div>
        </div>
      </section>

      <footer className="border-t border-[#1a1714]/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-[13px] text-[#665c52] sm:flex-row sm:items-center sm:px-10">
          <span className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-[9px] bg-[#1a1714] text-lime"><SearchIcon className="size-3.5" strokeWidth={2.8} /></span><b className="text-[#1a1714]">جویا</b> · نسخه‌ی اولیه</span>
          <span className="flex items-center gap-1.5 sm:ms-auto"><BookOpenIcon className="size-4" />قیمت‌ها از خود سرویس‌ها خوانده می‌شوند. سفارش و پرداخت در این نسخه نمایشی‌اند.</span>
        </div>
      </footer>
    </div>
  );
}

function Panel({ n, title, children, tone, icon: I }: { n: number; title: string; children: React.ReactNode; tone?: "dark"; icon?: typeof GiftIcon }) {
  const box = tone === "dark" ? "bg-[#1a1714] text-[#f7f2ea]" : "jy-edge bg-[#f3ede3]";
  return (
    <article className={`flex h-[340px] w-[min(82vw,340px)] shrink-0 snap-start flex-col gap-4 rounded-[30px] p-6 lg:h-[min(440px,52vh)] lg:w-[360px] ${box}`}>
      <span className="flex items-center gap-2"><span className={`flex size-8 items-center justify-center rounded-full font-display text-[14px] ${tone === "dark" ? "bg-lime text-[#1a1714]" : "bg-[#1a1714] text-lime"}`}>{I ? <I className="size-4" /> : n.toLocaleString("fa-IR")}</span><b className="text-[18px]">{title}</b></span>
      {children}
    </article>
  );
}
function Mini({ rows }: { rows: [string, string, string, boolean][] }) {
  return <ul className="flex flex-col gap-2">{rows.map(([t, m, src, win]) => <li key={t} className={`flex flex-col rounded-2xl bg-[#fbf8f3] px-3 py-2 text-[13px] ${win ? "ring-2 ring-lime" : "opacity-70"}`}><b>{t}</b><span className="flex justify-between text-[12px] text-[#665c52]"><span>{m}</span><span>{src}</span></span></li>)}</ul>;
}
function Why({ w }: { w: string[] }) {
  return <span className="flex flex-wrap gap-1">{w.map((x) => <span key={x} className="flex items-center gap-1 rounded-full bg-lime px-2 py-0.5 text-[12px] font-bold"><CheckIcon className="size-3" strokeWidth={3} />{x}</span>)}</span>;
}
function Stage({ when, tone, text, items }: { when: string; tone: "now" | "next" | "later"; text: string; items: string[] }) {
  return (
    <li className={`flex flex-col gap-3 rounded-[28px] p-6 ${tone === "now" ? "bg-[#1a1714] text-[#f7f2ea]" : tone === "next" ? "jy-edge bg-[#f3ede3]" : "border border-dashed border-[#1a1714]/20"}`}>
      <span className={`w-fit rounded-full px-3 py-1 text-[13px] font-bold ${tone === "now" ? "bg-lime text-[#1a1714]" : "bg-[#1a1714]/[0.07]"}`}>{when}</span>
      <b className="text-[17px] leading-8">{text}</b>
      <ul className="flex flex-col gap-2 text-[14px] leading-7">{items.map((t) => <li key={t} className="flex items-start gap-2"><CheckIcon className={`mt-1.5 size-4 shrink-0 ${tone === "now" ? "text-lime" : "text-[#8a7d6d]"}`} strokeWidth={3} />{t}</li>)}</ul>
    </li>
  );
}
