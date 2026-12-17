import type { Answer } from "@/server/jooya/agent";

// Played scenarios for the presentation (Ava, Dec 17): the real app UI, driven like a screen recording — the
// question types itself, the form fills, answers arrive. Sample data in the shape the live agent returns; nothing is
// fetched or saved.
export type PlayStep = { say: string; preset?: Record<string, string>; answer: Answer; think?: number; read?: number };

const BIRTHDAY = "تولد سارا پنج‌شنبه‌ست؛ یه کادو تا ۲ میلیون و یه شام دنج نزدیک ونک، بعدش هم یه جای خوب";
const P = (t: string, lat: number, lng: number, sub: string, rating: number, why: string[] = []) => ({ title: t, sub, source: "بلد", url: "https://balad.ir", lat, lng, rating, why });

export const PLAYS: Record<string, { title: string; steps: PlayStep[] }> = {
  birthday: {
    title: "برنامه‌ی تولد: کادو، شام و بعدش",
    steps: [
      {
        say: BIRTHDAY, think: 1800,
        answer: { kind: "form", topic: "plan", cta: "برنامه را بچین", chips: ["تولد", "کادو", "رستوران", "بعدش"], title: "برای اینکه تولد خوب جور شود، این‌ها را بگویید:", fields: [
          { key: "interest", type: "choice", label: "به چی علاقه دارد؟", groups: [{ title: "", options: ["کتاب", "عطر", "اکسسوری", "گجت", "گل و گیاه"] }], other: false },
          { key: "cuisine", type: "choice", label: "رستوران چه سبکی؟", groups: [{ title: "", options: ["ایرانی", "ایتالیایی", "فست‌فود", "دریایی"] }], other: false },
          { key: "people", type: "number", label: "چند نفرید؟", unit: "نفر", min: 1, max: 20 },
          { key: "after", type: "choice", label: "بعد از شام چه حالی؟", groups: [{ title: "", options: ["کافه", "پارک", "شیرینی و دسر", "سینما"] }], other: false },
        ] },
      },
      {
        say: "عطر · ایتالیایی · ۴ نفر · بعدش کافه", preset: { interest: "عطر", cuisine: "ایتالیایی", people: "۴", after: "کافه" }, think: 3200, read: 9000,
        answer: { kind: "plan", chips: ["تولد", "عطر", "ایتالیایی", "کافه"], title: "برنامه‌ی تولد", parts: [
          { key: "gift", title: "کادو: عطر", note: "تا ۲ میلیون تومان", items: [
            { title: "ادوپرفیوم زنانه گل‌ها، ۱۰۰ میل", price: 1_650_000, source: "ترب", url: "https://torob.com", why: ["ارزان‌ترین گزینه", "در بودجه‌ی شما"] },
            { title: "ست هدیه‌ی عطر و لوسیون", price: 1_980_000, source: "دیجی‌کالا", url: "https://digikala.com", rating: 4.6, why: ["بیشترین امتیاز", "در بودجه‌ی شما"] },
            { title: "عطر جیبی زنانه، ۳۰ میل", price: 1_720_000, source: "دیجی‌کالا", url: "https://digikala.com", rating: 4.3, why: ["در بودجه‌ی شما"] },
          ] },
          { key: "food", title: "رستوران ایتالیایی نزدیک ونک", note: "برای ۴ نفر؛ رزرو را خودتان با رستوران هماهنگ می‌کنید", items: [
            P("رستوران ایتالیایی ونک", 35.7592, 51.4092, "ونک، خیابان ملاصدرا", 4.6, ["نزدیک‌تر از بقیه", "بیشترین امتیاز"]),
            P("پاستاخانه‌ی کوچک", 35.7655, 51.4148, "ونک، خیابان شیراز", 4.4),
          ] },
          { key: "after", title: "بعدش: کافه نزدیک رستوران ایتالیایی ونک", items: [
            P("کافه‌ی حیاط", 35.7601, 51.4075, "۳۰۰ متر از رستوران", 4.5, ["نزدیک‌تر از بقیه"]),
            P("کافه‌کتاب نارنج", 35.7622, 51.4121, "۶۰۰ متر از رستوران", 4.4),
          ] },
        ], map: { me: { lat: 35.7575, lng: 51.41 }, points: [{ lat: 35.7592, lng: 51.4092, label: "رستوران ایتالیایی ونک" }, { lat: 35.7655, lng: 51.4148, label: "پاستاخانه‌ی کوچک" }, { lat: 35.7601, lng: 51.4075, label: "کافه‌ی حیاط" }, { lat: 35.7622, lng: 51.4121, label: "کافه‌کتاب نارنج" }] },
        next: ["عطر ارزان‌تر تا ۱ میلیون", "رستوران دیگه نزدیک ونک", "کافه نزدیک ونک"] },
      },
    ],
  },
  fridge: {
    title: "فروش یخچال در دیوار",
    steps: [
      {
        say: "یخچالم کهنه شده، می‌خوام بفروشمش", think: 1500,
        answer: { kind: "form", topic: "sell", cta: "قیمت‌گذاری کن", chips: ["یخچال", "فروش در دیوار"], title: "برای قیمت‌گذاری یخچال، این‌ها را بگویید:", fields: [
          { key: "brand", type: "choice", label: "برند", groups: [{ title: "ایرانی", options: ["اسنوا", "پاکشوما", "امرسان", "الکترواستیل"] }, { title: "خارجی", options: ["ال‌جی", "سامسونگ", "بوش", "هایسنس"] }], other: true },
          { key: "age", type: "number", label: "چند سال کار کرده؟", unit: "سال", min: 0, max: 40 },
        ] },
      },
      {
        say: "برند: ال‌جی · ۸ سال کار کرده", preset: { brand: "ال‌جی", age: "۸" }, think: 2800, read: 6500,
        answer: { kind: "results", chips: ["یخچال", "ال‌جی", "۸ سال کار", "دیوار"], title: "آگهی‌های مشابه در تهران", range: { low: 19_000_000, mid: 20_500_000, high: 22_500_000, n: 24 },
          items: [
            { title: "یخچال فریزر ال‌جی، ۷ سال کارکرد", sub: "سعادت‌آباد · سالم و تمیز", price: 22_500_000, source: "دیوار", url: "https://divar.ir" },
            { title: "یخچال ال‌جی ۲۴ فوت", sub: "شهرک غرب · کم‌کار", price: 21_000_000, source: "دیوار", url: "https://divar.ir" },
            { title: "یخچال فریزر ال‌جی، ۹ سال", sub: "پونک · بدون ایراد", price: 19_500_000, source: "دیوار", url: "https://divar.ir" },
            { title: "یخچال ال‌جی دوقلو", sub: "ونک · فوری", price: 18_800_000, source: "دیوار", url: "https://divar.ir" },
            { title: "یخچال فریزر ال‌جی، ۸ سال", sub: "تجریش · سالم", price: 20_000_000, source: "دیوار", url: "https://divar.ir" },
            { title: "یخچال ال‌جی نقره‌ای", sub: "جنت‌آباد", price: 20_800_000, source: "دیوار", url: "https://divar.ir" },
          ], next: ["متن آگهی رو برام بنویس", "قیمت نوِ همین مدل چنده؟"] },
      },
      {
        say: "متن آگهی رو برام بنویس", think: 1800, read: 8000,
        answer: { kind: "listing", chips: ["یخچال", "ال‌جی", "آگهی دیوار"], title: "متن آگهی آماده است. هر جا لازم است عوضش کنید:", adTitle: "یخچال فریزر ال‌جی ۲۴ فوت سالم", adText: "یخچال فریزر ال‌جی ۲۴ فوت، ۸ سال کارکرد، سالم و بی‌مشکل.\nسرمایش و برفک‌زدایی درست کار می‌کند. ظاهر تمیز، بدون ضربه.\nبه دلیل تعویض لوازم فروخته می‌شود. امکان دیدن و تست در محل.\nقیمت ۲۰ میلیون تومان، کمی قابل مذاکره.", price: 20_000_000, postUrl: "https://divar.ir/new", next: ["قیمت رو کمتر بذار"] },
      },
    ],
  },
  shoe: {
    title: "کفش پیاده‌روی در بودجه",
    steps: [
      {
        say: "یه کفش پیاده‌روی زنانه می‌خوام، تا ۵ میلیون", think: 1500,
        answer: { kind: "form", topic: "product", cta: "پیدا کن", chips: ["کفش", "تا ۵ میلیون"], title: "برای اینکه کفش درست پیدا کنم، این‌ها را بگویید:", fields: [
          { key: "kind", type: "choice", label: "چه نوع کفشی؟", groups: [{ title: "روزمره", options: ["کتانی", "پیاده‌روی", "دویدن", "کوهنوردی"] }, { title: "مهمانی", options: ["رسمی", "مجلسی", "کالج"] }], other: true },
          { key: "size", type: "number", label: "سایز", unit: "", min: 20, max: 48 },
        ] },
      },
      {
        say: "پیاده‌روی · سایز ۳۸", preset: { kind: "پیاده‌روی", size: "۳۸" }, think: 2800, read: 8000,
        answer: { kind: "results", chips: ["کفش", "پیاده‌روی", "زنانه", "سایز ۳۸", "تا ۵ میلیون"], title: "قیمت‌ها در فروشگاه‌ها", items: [
          { title: "کفش پیاده‌روی زنانه اسکچرز GoWalk", price: 4_200_000, source: "دیجی‌کالا", url: "https://digikala.com", rating: 4.6, why: ["بیشترین امتیاز", "در بودجه‌ی شما"] },
          { title: "کفش پیاده‌روی زنانه آدیداس Duramo", price: 3_750_000, source: "ترب", url: "https://torob.com", rating: 4.4, why: ["ارزان‌ترین گزینه", "در بودجه‌ی شما"] },
          { title: "کفش ورزشی زنانه نایکی Revolution", price: 4_800_000, source: "دیجی‌کالا", url: "https://digikala.com", rating: 4.5, why: ["در بودجه‌ی شما"] },
          { title: "کفش پیاده‌روی زنانه ریباک Lite", price: 3_990_000, source: "ترب", url: "https://torob.com", rating: 4.2, why: ["در بودجه‌ی شما"] },
          { title: "کفش راحتی زنانه آسیکس Gel", price: 4_650_000, source: "دیجی‌کالا", url: "https://digikala.com", rating: 4.5, why: ["در بودجه‌ی شما"] },
          { title: "کفش پیاده‌روی زنانه پوما Softride", price: 4_100_000, source: "ترب", url: "https://torob.com", rating: 4.3, why: ["در بودجه‌ی شما"] },
        ], next: ["ارزون‌ترین کدومه؟", "فروشگاه حضوری نزدیکم داره؟"] },
      },
    ],
  },
};
