// Reading a Jooya live question (pure, no I/O): the product noun, the budget, whether it is about selling, and the
// words worth sending to a search box.
const FA = "۰۱۲۳۴۵۶۷۸۹";
export const toLatin = (s: string) => s.replace(/٫/g, ".").replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export const NOUNS = ["یخچال فریزر", "ساید بای ساید", "یخچال", "فریزر", "ماشین لباسشویی", "لباسشویی", "ماشین ظرفشویی", "ظرفشویی", "اجاق گاز", "اجاق", "مایکروویو", "سرخ کن", "سرخ‌کن", "تلویزیون", "جاروبرقی", "جارو شارژی", "کولر گازی", "کولر", "اتو", "کتری برقی", "کتری", "چای ساز", "چای‌ساز", "قهوه ساز", "قهوه‌ساز", "اسپرسوساز", "آبمیوه گیری", "مخلوط کن", "هود", "بخاری", "پنکه", "گوشی", "موبایل", "لپ تاپ", "لپ‌تاپ", "هدفون", "تبلت", "کفش", "کت و شلوار", "کت‌وشلوار", "مانتو", "کاپشن", "ساعت"];
export const ACCESSORY = /مگنت|استیکر|برچسب|کاور|قاب|محافظ|اسباب ?بازی|عروسک|مینیاتوری|ماکت|جاکلیدی|پوستر|تابلو|کیف|شارژر|قطعه|لوازم یدکی|فیلتر/;
const STOP = new Set(["می‌خوام", "میخوام", "می", "خوام", "می‌خواهم", "میخواهم", "لطفا", "لطفاً", "برام", "برای", "یه", "یک", "پیدا", "کن", "بکن", "بگرد", "دنبال", "هستم", "بده", "بخرم", "خرید", "قیمت", "چنده", "چند", "ارزون", "ارزان", "خوب", "توی", "تو", "از", "با", "که", "رو", "را", "من", "و", "هم", "داره", "دارید", "باشه", "کنم", "بذارم", "بزارم", "تومان", "تومن", "میلیون", "بودجه", "بودجه‌م", "بودجه‌ام", "تومنه", "کفشی"]);

/** «تا ۶۰ میلیون» → 60,000,000 Toman. */
export function budget(q: string): number | null {
  const m = toLatin(q).match(/(?:تا|زیر|حداکثر|کمتر از|بودجه(?:‌?(?:ام|م))?(?:\s*(?:هم|حدود|ام|:))*)\s*([\d.,/]+)\s*(میلیون|میلیارد|هزار)?/);
  if (!m) return null;
  const n = Number(m[1].replace(/[,،]/g, "").replace("/", "."));
  if (!n) return null;
  return Math.round(n * (m[2] === "میلیارد" ? 1e9 : m[2] === "هزار" ? 1e3 : 1e6));
}
export const nounOf = (q: string) => NOUNS.find((n) => q.includes(n)) ?? null;
export const isSell = (q: string) => /بفروش|فروختن|فروش |آگهی|دیوار|دست ?دوم|کارکرده|بفروشمش/.test(q);
export const hasDetail = (q: string) => /\d|[۰-۹]|سال|فوت|لیتر|ساید|اسنوا|ال ?جی|سامسونگ|بوش|پاکشوما|امرسان|دوو|هیمالیا|جنرال|سونی|ایکس ?ویژن|هایسنس|تی ?سی ?ال/.test(q);

/** The words worth sending to a search box: the product noun, brand, model and sizes; no fillers, no budget phrase. */
export function clean(q: string) {
  const text = toLatin(q)
    .replace(/(?:تا|زیر|حداکثر|کمتر از)\s*[\d.,/]+\s*(میلیون|میلیارد|هزار)?\s*(تومان|تومن)?/g, " ")
    .replace(/[؟?!.،,]/g, " ");
  return text.split(/\s+/).filter(Boolean).map((w) => {
    // «یخچالمو», «یخچالم» → «یخچال»
    const base = NOUNS.find((n) => !n.includes(" ") && w.startsWith(n) && w.length <= n.length + 3);
    return base ?? w;
  }).filter((w) => !STOP.has(w) && !/^(دیوار|بفروشم(ش)?|فروش|بفروش|آگهی|دست|دوم|توی|تو)$/.test(w)).join(" ").trim();
}

