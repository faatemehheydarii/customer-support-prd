import type { ArtKind } from "../ui/art";
import type { Scenario } from "../types";

// Sample data for the Khaneh-Ara demo. Realistic, not live: the presenter shows «داده‌ی نمونه» beside the device.
// Source names are the Iranian services the iran-mcp servers read (Digikala, Torob, Technolife, Emalls, Divar, Neshan).
export type Offer = { store: string; source: string; price: number; when: string; ship: string };
export type DemoProduct = { id: string; name: string; brand: string; art: ArtKind; volume: number; energy: string; width: number; noise: number; warranty: string; offers: Offer[]; why: string };

export const FRIDGES: DemoProduct[] = [
  {
    id: "lg", name: "ساید بای ساید ال‌جی GC-B257", brand: "ال‌جی", art: "fridge-sbs", volume: 643, energy: "A++", width: 91, noise: 39, warranty: "۲۴ ماه",
    why: "کم‌مصرف‌ترین و جادارترین؛ برای ۴ نفر راحت",
    offers: [
      { store: "تکنولایف", source: "تکنولایف", price: 78_400_000, when: "۴ دقیقه پیش", ship: "ارسال ۲ روزه" },
      { store: "دیجی‌کالا", source: "دیجی‌کالا", price: 79_900_000, when: "۲ دقیقه پیش", ship: "ارسال فردا" },
      { store: "لوازم خانگی پارس", source: "ترب", price: 77_650_000, when: "۱۱ دقیقه پیش", ship: "ارسال ۳ روزه" },
    ],
  },
  {
    id: "snowa", name: "ساید بای ساید اسنوا SN8-2250", brand: "اسنوا", art: "fridge-sbs", volume: 610, energy: "A+", width: 90, noise: 41, warranty: "۱۸ ماه",
    why: "ارزان‌ترین گزینه‌ی کم‌مصرف",
    offers: [
      { store: "دیجی‌کالا", source: "دیجی‌کالا", price: 64_200_000, when: "۲ دقیقه پیش", ship: "ارسال فردا" },
      { store: "ایمالز · خانه‌لوکس", source: "ایمالز", price: 63_500_000, when: "۸ دقیقه پیش", ship: "ارسال ۲ روزه" },
    ],
  },
  {
    id: "samsung", name: "ساید بای ساید سامسونگ RS62", brand: "سامسونگ", art: "fridge-sbs", volume: 635, energy: "A+", width: 91, noise: 37, warranty: "۲۴ ماه",
    why: "بی‌صداترین؛ آبسردکن دارد",
    offers: [
      { store: "ترب · آشپزخانه‌من", source: "ترب", price: 79_300_000, when: "۶ دقیقه پیش", ship: "ارسال ۲ روزه" },
      { store: "تکنولایف", source: "تکنولایف", price: 79_800_000, when: "۴ دقیقه پیش", ship: "ارسال ۲ روزه" },
    ],
  },
];
export const best = (p: DemoProduct) => p.offers.reduce((a, b) => (b.price < a.price ? b : a));

export const BUNDLE = [
  { cat: "یخچال", name: "یخچال فریزر اسنوا SN4", art: "fridge" as ArtKind, price: 48_900_000, source: "دیجی‌کالا", alt: { name: "ساید بای ساید اسنوا SN8", price: 63_500_000 } },
  { cat: "لباسشویی", name: "لباسشویی ال‌جی ۹ کیلو", art: "washer" as ArtKind, price: 41_700_000, source: "تکنولایف" },
  { cat: "اجاق گاز", name: "اجاق ۵ شعله داتیس", art: "stove" as ArtKind, price: 14_800_000, source: "ترب" },
  { cat: "تلویزیون", name: "تلویزیون ۵۵ اینچ ایکس‌ویژن", art: "tv" as ArtKind, price: 32_900_000, source: "دیجی‌کالا" },
  { cat: "کتری برقی", name: "کتری برقی بوش", art: "kettle" as ArtKind, price: 3_900_000, source: "باسلام" },
];

const S = (id: string, label: string, dur: number) => ({ id, label, dur });

export const KHANEH_SCENARIOS: Scenario[] = [
  {
    id: "buy", product: "khaneh", device: "mobile", title: "خرید یخچال، از سؤال تا پرداخت",
    caption: "نیاز را می‌گوید؛ خانه‌آرا از چند فروشگاه می‌گردد، مقایسه می‌کند و سفارش را تا پرداخت پیش می‌برد.",
    steps: [S("hi", "شروع", 2200), S("ask", "درخواست", 5200), S("scan", "جستجو در فروشگاه‌ها", 4200), S("results", "سه پیشنهاد", 5200), S("compare", "مقایسه", 6500), S("offer", "انتخاب فروشنده", 5200), S("address", "آدرس روی نقشه", 7500), S("summary", "خلاصه‌ی سفارش", 5200), S("pay", "پرداخت نمایشی", 6500), S("done", "ثبت سفارش", 6000)],
  },
  {
    id: "price", product: "khaneh", device: "mobile", title: "مقایسه‌ی قیمت در فروشگاه‌ها",
    caption: "قیمت یک مدل در فروشگاه‌های مختلف، با منبع و زمان هر قیمت و روند قیمت.",
    steps: [S("hi", "شروع", 1800), S("ask", "درخواست", 4200), S("scan", "جستجو", 3800), S("table", "قیمت‌ها", 6000), S("trend", "روند قیمت", 6000)],
  },
  {
    id: "bundle", product: "khaneh", device: "tablet", title: "جهیزیه با یک بودجه",
    caption: "پنج وسیله، یک بودجه، از فروشگاه‌های مختلف؛ با یک لمس عوض می‌شود.",
    steps: [S("hi", "شروع", 1800), S("ask", "درخواست", 4800), S("scan", "جستجو", 3800), S("plan", "پکیج پیشنهادی", 6500), S("swap", "عوض کردن یخچال", 5500), S("list", "فهرست خرید", 6000)],
  },
  {
    id: "fit", product: "khaneh", device: "tablet", title: "یخچالی که جا شود",
    caption: "بودجه و اندازه‌ی جا را می‌پرسد؛ فقط چیزهایی که جا می‌شوند می‌آیند.",
    steps: [S("hi", "شروع", 1800), S("ask", "درخواست", 4200), S("scan", "جستجو", 3600), S("results", "سه پیشنهاد", 5500), S("fitcheck", "جا می‌شود؟", 6500)],
  },
  {
    id: "support", product: "khaneh", device: "mobile", title: "پشتیبانی بعد از خرید",
    caption: "جواب از راهنمای همان دستگاه؛ اگر حل نشد، با کل سابقه به کارشناس می‌رسد.",
    steps: [S("hi", "شروع", 1800), S("ask", "سؤال", 4500), S("guide", "راهنمای دستگاه", 7000), S("fail", "حل نشد", 3500), S("handoff", "ارجاع به کارشناس", 6000)],
  },
  {
    id: "sell", product: "khaneh", device: "mobile", title: "فروش یخچال قبلی در دیوار",
    caption: "قیمت آگهی‌های مشابه در دیوار را می‌سنجد و متن آگهی را آماده می‌کند.",
    steps: [S("hi", "شروع", 1800), S("ask", "درخواست", 4500), S("scan", "بررسی آگهی‌ها", 3800), S("range", "بازه‌ی قیمت", 6000), S("draft", "پیش‌نویس آگهی", 6000)],
  },
];

export const NARROW = [
  { id: "n1", name: "یخچال فریزر اسنوا SN4-0270", width: 68, price: 52_800_000, energy: "A+", source: "دیجی‌کالا", when: "۳ دقیقه پیش" },
  { id: "n2", name: "یخچال فریزر ال‌جی GR-B309", width: 60, price: 58_900_000, energy: "A++", source: "تکنولایف", when: "۵ دقیقه پیش" },
  { id: "n3", name: "یخچال فریزر بوش KGN-39", width: 60, price: 57_300_000, energy: "A++", source: "ترب", when: "۹ دقیقه پیش" },
];
