// Iranian services Khaneh-Ara and Jooya can read through the open-source iran-mcp servers (github.com/sepehr071/iran-mcp,
// checked Dec 14 2026: 97 read-only servers, PolyForm Noncommercial). «live» = queried from our server in Jooya's live
// mode (Digikala, Torob); «ready» = an MCP server with these tools exists and was reviewed, not yet wired in; «demo» = shown
// with sample data in the prototypes.
export type Svc = { name: string; tools: string; status: "live" | "ready"; use: string };
export type SvcGroup = { title: string; items: Svc[] };

export const SERVICE_GROUPS: SvcGroup[] = [
  { title: "خرید و قیمت", items: [
    { name: "دیجی‌کالا", tools: "۲۳ ابزار", status: "live", use: "جستجوی کالا، مقایسه‌ی فروشنده‌ها، تاریخچه‌ی قیمت" },
    { name: "ترب", tools: "۲۶ ابزار", status: "live", use: "قیمت یک کالا در همه‌ی فروشگاه‌ها، روند قیمت" },
    { name: "تکنولایف", tools: "۱۹ ابزار", status: "ready", use: "لوازم دیجیتال و خانگی، قیمت قسطی" },
    { name: "ایمالز", tools: "۱۰ ابزار", status: "ready", use: "مقایسه‌ی قیمت فروشگاه‌ها" },
    { name: "باسلام", tools: "۷ ابزار", status: "ready", use: "کالای غرفه‌دارها" },
    { name: "اسنپ‌شاپ", tools: "۱۳ ابزار", status: "ready", use: "پیشنهاد فروشنده‌ها" },
    { name: "مسترکالا", tools: "۱۴ ابزار", status: "ready", use: "قیمت، موجودی و ارسال" },
  ] },
  { title: "دست‌دوم", items: [
    { name: "دیوار", tools: "۳۱ ابزار", status: "ready", use: "آگهی‌های مشابه، قیمت‌گذاری پیشنهادی" },
    { name: "شیپور", tools: "۱۱ ابزار", status: "ready", use: "خلاصه‌ی قیمت آگهی‌ها" },
  ] },
  { title: "غذا و سوپرمارکت", items: [
    { name: "اسنپ‌فود", tools: "۲۱ ابزار", status: "ready", use: "رستوران‌های باز، منو، هزینه‌ی ارسال" },
    { name: "تپسی‌فود", tools: "۱۱ ابزار", status: "ready", use: "رستوران‌ها و تخفیف‌ها" },
    { name: "اوکالا", tools: "۱۶ ابزار", status: "ready", use: "مقایسه‌ی قیمت سوپرمارکت‌ها" },
  ] },
  { title: "سفر و اقامت", items: [
    { name: "جاباما", tools: "۱۹ ابزار", status: "ready", use: "ویلا و اقامتگاه با قیمت دقیق" },
    { name: "اتاقک", tools: "۱۵ ابزار", status: "ready", use: "اقامتگاه و تقویم قیمت" },
    { name: "علی‌بابا", tools: "۱۴ ابزار", status: "ready", use: "قطار، اتوبوس، پرواز، هتل" },
    { name: "رجا", tools: "۵ ابزار", status: "ready", use: "بلیت قطار" },
    { name: "هواشناسی", tools: "۹ ابزار", status: "ready", use: "پیش‌بینی هوای شهرها" },
  ] },
  { title: "نقشه و مسیر", items: [
    { name: "نشان", tools: "۱۱ ابزار", status: "ready", use: "مکان‌ها، مسیر مترو و ماشین" },
    { name: "بلد", tools: "۹ ابزار", status: "ready", use: "مکان‌های نزدیک، مسیر رانندگی" },
  ] },
  { title: "مد و پوشاک", items: [
    { name: "دیجی‌استایل", tools: "۶ ابزار", status: "ready", use: "جستجوی پوشاک و برند" },
    { name: "بانی‌مد", tools: "۷ ابزار", status: "ready", use: "قیمت، سایز و موجودی" },
  ] },
  { title: "فارسی و دانستنی", items: [
    { name: "گنجور", tools: "۱۸ ابزار", status: "ready", use: "شعر، معنی، فال" },
    { name: "ویکی‌پدیای فارسی", tools: "ابزار جستجو", status: "ready", use: "خلاصه‌ی مقاله‌ها" },
  ] },
];

/** The services that matter for buying home appliances (Khaneh-Ara). */
export const KHANEH_SERVICES = ["دیجی‌کالا", "ترب", "تکنولایف", "ایمالز", "باسلام", "دیوار", "نشان"];
