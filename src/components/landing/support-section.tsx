import Link from "next/link";
import { ArrowLeftIcon, BookOpenIcon, HeadsetIcon, ShieldCheckIcon, TruckIcon, WrenchIcon } from "lucide-react";
import { Reveal } from "./reveal";

// Support as its own pillar (external review, Dec 14): what the assistant answers after the purchase, each with a real
// question and an answer taken from the catalog guides or the store's own policy. No persona for the assistant.
type QA = { icon: typeof BookOpenIcon; title: string; q: string; a: string };

export function SupportSection({ storeAnswer }: { storeAnswer: { q: string; a: string; store: string } | null }) {
  const items: QA[] = [
    { icon: BookOpenIcon, title: "راهنمای استفاده", q: "دمای یخچال را روی چند بگذارم؟", a: "یخچال ۳ تا ۵ درجه و فریزر منفی ۱۸ درجه. بعد از تغییر، ۲۴ ساعت صبر کنید تا دما ثابت شود." },
    { icon: WrenchIcon, title: "رفع مشکل", q: "لباسشویی آب را تخلیه نمی‌کند.", a: "فیلتر پمپ پایین دستگاه را باز و تمیز کنید و ببینید شلنگ تخلیه خم نشده باشد." },
    { icon: ShieldCheckIcon, title: "گارانتی", q: "گارانتی سرخ‌کن دلونگی FH-1396 چقدر است؟", a: "۲۴ ماه گارانتی شرکتی. شرایط هر فروشگاه را هم جدا می‌گوید." },
    storeAnswer
      ? { icon: TruckIcon, title: "خدمات فروشگاه", q: storeAnswer.q, a: storeAnswer.a }
      : { icon: TruckIcon, title: "خدمات فروشگاه", q: "ارسال و نصب دارید؟", a: "جواب از سیاست ارسال و نصب همان فروشگاه می‌آید." },
    { icon: HeadsetIcon, title: "کارشناس پشتیبانی", q: "مشکلم حل نشد.", a: "گفت‌وگو با همه‌ی پیام‌های قبلی به کارشناس پشتیبانی فروشگاه می‌رسد؛ لازم نیست از اول توضیح بدهید." },
  ];
  return (
    <section id="support" className="scroll-mt-16 border-t border-foreground/10 py-20">
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-10">
        <Reveal className="mb-10 flex max-w-2xl flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-lime px-3.5 py-1.5 text-label"><HeadsetIcon className="size-4" aria-hidden />پشتیبانی</span>
          <h2 className="font-display text-display md:text-[44px] md:leading-[1.3]">بعد از خرید هم جواب سؤال‌هایتان را می‌گیرید</h2>
          <p className="text-body-lg text-muted-foreground">درباره‌ی وسیله‌ای که دارید بپرسید. جواب از راهنمای همان دستگاه و شرایط همان فروشگاه می‌آید، نه از حدس. اگر جواب مطمئنی نباشد، همین را می‌گوید و گفت‌وگو را به کارشناس می‌سپارد.</p>
        </Reveal>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <li key={it.title} className="flex flex-col gap-3 rounded-[28px] bg-card p-5 shadow-sm">
              <span className="flex items-center gap-2 text-label font-bold"><span className="flex size-8 items-center justify-center rounded-full bg-secondary"><it.icon className="size-4" aria-hidden /></span>{it.title}</span>
              <span className="ms-auto w-fit max-w-[90%] rounded-2xl rounded-ee-md bg-foreground px-3.5 py-2 text-body text-background">{it.q}</span>
              <span className="w-fit max-w-[92%] rounded-2xl rounded-es-md bg-secondary px-3.5 py-2 text-body">{it.a}</span>
            </li>
          ))}
          <li className="flex flex-col justify-between gap-4 rounded-[28px] bg-foreground p-5 text-background">
            <span className="text-title font-bold">سؤال یا مشکلی دارید؟</span>
            <span className="text-body text-background/70">اسم یا مدل وسیله را بنویسید و سؤالتان را بپرسید.</span>
            <Link href="/app" className="inline-flex w-fit items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-label font-bold text-foreground hover:bg-lime/85">سؤالتان را بپرسید<ArrowLeftIcon className="size-4" aria-hidden /></Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
