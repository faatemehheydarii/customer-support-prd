// Deterministic understanding for the v3 assistant (fake model, and the rules that win for exact values).
import { SCENARIOS } from "./bundle";
import type { Feedback, Needs, ShopUnderstanding, ShopVocabulary } from "./types";

export const fa = (s: string) =>
  s.replace(/‌/g, " ").replace(/\s+/g, " ").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/ي/g, "ی").replace(/ك/g, "ک").trim();

/** Category words (VL-30) → key. More specific phrases first. */
const CATEGORY_WORDS: [RegExp, string][] = [
  [/ظرفشویی|ظرف شویی/, "dishwasher"],
  [/لباسشویی|لباس شویی|ماشین لباس/, "washer"],
  [/یخچال|فریزر|ساید/, "fridge"],
  [/اجاق|گاز رومیزی|گاز مبله|اجاق گاز|شعله/, "stove"],
  [/سرخ ?کن|هواپز|ایرفرایر|air ?fryer/i, "airfryer"],
  [/قهوه|اسپرسو|کافی ?میکر/, "coffee"],
  [/کتری|چای ?ساز/, "kettle"],
  [/مایکروویو|ماکروویو|مایکروفر/, "microwave"],
  [/جارو/, "vacuum"],
  [/اتو(?!ماتیک)/, "iron"],
];

const WORD_NUM: Record<string, number> = { یک: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10, بیست: 20, سی: 30, چهل: 40, پنجاه: 50, شصت: 60, هفتاد: 70, هشتاد: 80, نود: 90, صد: 100, دویست: 200 };

/** «۶۰ میلیون»، «۸ تومن» (in appliance talk = million)، «۱۲۰۰۰۰۰۰ تومان»، «شصت میلیون» → toman. */
export function parseMoney(raw: string): number | undefined {
  const t = fa(raw).replace(/(\d)[٬,](?=\d{3})/g, "$1");
  const m = t.match(/(\d+(?:[.,/]\d+)?)\s*(میلیون|ملیون|م\b|تومن|تومان|هزار)?/);
  const w = Object.keys(WORD_NUM).sort((a, b) => b.length - a.length).find((k) => new RegExp(`(^|\\s)${k}(\\s+و\\s+\\S+)?\\s*(میلیون|تومن)`).test(t));
  let n: number | undefined;
  let unit: string | undefined;
  if (m) {
    n = Number(m[1].replace(/[,/]/g, "."));
    unit = m[2];
  } else if (w) {
    n = WORD_NUM[w];
    const extra = t.match(new RegExp(`${w}\\s+و\\s+(\\S+)`))?.[1];
    if (extra && WORD_NUM[extra]) n += WORD_NUM[extra];
    unit = "میلیون";
  }
  if (n === undefined || Number.isNaN(n)) return undefined;
  if (unit === "هزار") return Math.round(n * 1000);
  if (n < 1000) return Math.round(n * 1_000_000); // «۶۰ میلیون» or bare «۶۰ تومن»
  return Math.round(n);
}

function budget(t: string): Pick<Needs, "budgetMax" | "budgetMin"> {
  const out: Pick<Needs, "budgetMax" | "budgetMin"> = {};
  const max = t.match(/(زیر|کمتر از|تا|حداکثر|نهایتا|نهایتاً|سقف|بودجه(?:م)?(?: حدود| تا)?)\s+([^،,.؟?]{1,30}?(میلیون|تومن|تومان|ملیون|\d{6,}))/);
  if (max) out.budgetMax = parseMoney(max[2]);
  const min = t.match(/(بالای|بیشتر از|حداقل|از)\s+([^،,.؟?]{1,30}?(میلیون|تومن|تومان|ملیون))(?!\s*تا)/);
  if (min && min[1] !== "از") out.budgetMin = parseMoney(min[2]);
  const range = t.match(/بین\s+([^،,.؟?]+?)\s+(?:تا|و)\s+([^،,.؟?]+?(میلیون|تومن|تومان))/);
  if (range) {
    const unit = range[3];
    out.budgetMin = parseMoney(/میلیون|تومن|تومان/.test(range[1]) ? range[1] : `${range[1]} ${unit}`);
    out.budgetMax = parseMoney(range[2]);
  }
  return out;
}

export function detectFeedback(t: string): Feedback | undefined {
  if (/ارزون ?تر|ارزان ?تر|قیمت پایین ?تر|گرونه|گرون ?ه|خیلی گرون/.test(t)) return "cheaper";
  if (/کیفیت (بالا|بهتر)|بهترش|باکیفیت ?تر|با کیفیت ?تر/.test(t)) return "better";
  if (/برند(ی)? دیگه|برند(ی)? دیگر|مارک دیگه|غیر از این برند/.test(t)) return "other_brand";
  if (/طراحی (متفاوت|دیگه|دیگر)|شکل دیگه|ظاهر دیگه|مدل دیگه/.test(t)) return "other_design";
  return undefined;
}

const PACKAGE_WORDS = /جهیزیه|جهازیه|پکیج|بسته کامل|کل خونه|کل خانه|همه وسایل|تجهیز|خونه اول|خانه اول|سرویس کامل/;

/** A package: two or more appliance types, a package word, or a simulator scenario name. */
function packageCats(t: string, v: ShopVocabulary): string[] | undefined {
  const known = new Set(v.categories.map((c) => c.key));
  const named = [...new Set(CATEGORY_WORDS.filter(([re]) => re.test(t)).map(([, k]) => k))].filter((k) => known.has(k));
  if (named.length >= 2) return named;
  const scenario = SCENARIOS.find((s) => t.includes(fa(s.label)));
  if (scenario) return scenario.cats.filter((k) => known.has(k));
  if (!PACKAGE_WORDS.test(t)) return undefined;
  if (named.length === 1 && !/جهیزیه|جهازیه|پکیج|کل خونه|کل خانه/.test(t)) return undefined; // «تجهیز یخچال» is one appliance
  const key = /آشپزخ/.test(t) ? (/کوچک|وسایل برقی کوچک/.test(t) ? "small" : "first") : "full";
  return SCENARIOS.find((s) => s.key === key)!.cats.filter((k) => known.has(k));
}

export function understandShop(raw: string, v: ShopVocabulary): ShopUnderstanding {
  const t = fa(raw);
  const needs: Needs = {};
  const category = CATEGORY_WORDS.find(([re]) => re.test(t))?.[1];
  if (category && v.categories.some((c) => c.key === category)) needs.category = category;
  if (/(عرض|جا|اندازه) مهم نیست/.test(t)) needs.widthSkipped = true;
  else if (/فرقی نمی ?کن|مهم نیست|هر قیمتی/.test(t)) needs.budgetSkipped = true;
  Object.assign(needs, Object.fromEntries(Object.entries(budget(t)).filter(([, x]) => x !== undefined)));

  const brandOut = v.brands.filter((b) => new RegExp(`(نه|بدون|غیر از|به جز|بجز|نمی ?خوام)\\s+(برند\\s+)?${fa(b)}|${fa(b)}\\s+(نه|نباشه|نمی ?خوام)`).test(t));
  const brandIn = v.brands.filter((b) => t.includes(fa(b)) && !brandOut.includes(b));
  if (brandOut.length) needs.brandOut = brandOut;
  if (brandIn.length) needs.brandIn = brandIn;

  const width = t.match(/(عرض|پهنا|جا)[^\d]{0,20}(\d{2,3})\s*(سانت|سانتی)/) ?? t.match(/(\d{2,3})\s*سانت/);
  if (width) needs.maxWidth = Number(width[2] ?? width[1]);
  if (/کم ?مصرف|مصرف (برق )?(کم|پایین)|رده انرژی/.test(t)) needs.priority = "energy";
  else if (/کم ?صدا|بی ?صدا|صداش کم|آروم باشه/.test(t)) needs.priority = "quiet";
  else if (/باکیفیت|با کیفیت|کیفیت (خوب|بالا)|بادوام/.test(t)) needs.priority = "quality";
  else if (/ارزون|اقتصادی|ارزان/.test(t)) needs.priority = "price";
  const style = v.styles.find((s) => t.includes(fa(s)));
  if (style) needs.style = style;
  const colors = v.colors.filter((c) => t.includes(fa(c)));
  if (colors.length) needs.colors = colors;
  const features: string[] = [];
  if (/آب ?سرد ?کن/.test(t)) features.push("آب‌سردکن");
  if (/اینورتر/.test(t)) features.push("اینورتر");
  if (/توکار/.test(t)) features.push("توکار");
  if (/فر ?دار|با فر/.test(t)) features.push("فر");
  if (/شارژی|بی ?سیم/.test(t)) features.push("شارژی");
  if (/ساید ?بای ?ساید|دوقلو ?ساید/.test(t)) features.push("ساید بای ساید");
  else if (/فریزر (پایین|زیر)/.test(t)) features.push("فریزر پایین");
  else if (/فریزر (بالا|رو)/.test(t)) features.push("فریزر بالا");
  if (features.length) needs.features = features;

  const productRefs = v.products
    .filter((p) => t.includes(fa(p.model).toLowerCase()) || t.toLowerCase().includes(fa(p.model).toLowerCase()) || t.includes(fa(p.name)))
    .map((p) => p.slug);
  const storeRef = v.stores.find((s) => t.includes(fa(s.name)))?.slug;
  const branch = /شعبه|حضوری|آدرس|نشانی|کجاست مغازه|فروشگاه فیزیکی/.test(t);
  const safety = /بوی سوخت|بوی پلاستیک|جرقه|برق ?گرفت|دود (می ?کنه|میده|بلند)|بوی گاز|نشت (گاز|آب)|آتیش|آتش/.test(t);
  const base = { needs, productRefs: productRefs.length ? productRefs : undefined, storeRef, branch, safety };

  if (/پشتیبان|اپراتور|انسان|آدم واقعی|کارشناس/.test(t) && !/پشتیبانی (محصول|گارانتی)/.test(t)) return { intent: "human", ...base };
  if (/پیگیری|رهگیری|وضعیت سفارش|سفارشم|سفارش من|کد سفارش/.test(t)) return { intent: "order", ...base };
  if (/^کمکم کن انتخاب کنم$/.test(t)) return { intent: "shop", ...base, needs: {}, restart: true };
  const cats = packageCats(t, v);
  if (cats?.length && !safety && !/چطور|خراب|مشکل|گارانتی|مقایسه/.test(t)) return { intent: "bundle", ...base, needs: { ...needs, category: undefined }, bundle: { cats } };
  if (/پیشنهاد(های)? (بیشتر|دیگه|دیگر)|گزینه (های )?(دیگه|دیگر|بیشتر)|چیز دیگه ?ای|بیشتر نشون|موارد دیگه/.test(t)) return { intent: "more", ...base };
  const fb = detectFeedback(t);
  if (fb && !needs.category) return { intent: "feedback", feedback: fb, ...base };
  if (/مقایسه|فرقشون|تفاوت|کدوم بهتره|کدام بهتر|بهتره یا/.test(t)) return { intent: "compare", ...base };
  if (safety || /چطور|چه ?جوری|طرز استفاده|راهنما|خراب|کار نمی ?کنه|مشکل|ایراد|صدا میده|تمیز|بشورم|رسوب|گارانتی|خدمات پس از فروش|تعمیر/.test(t)) {
    return { intent: "support", topic: /گارانتی|خدمات پس از فروش/.test(t) ? "گارانتی" : undefined, ...base };
  }
  if (branch || (storeRef && /ارسال|مرجوع|پرداخت|قسط|ساعت|تماس/.test(t))) return { intent: "store_info", ...base };
  if (/(\d|میلیون)/.test(t) && !Object.keys(needs).length) {
    const money = parseMoney(t);
    if (money && /میلیون|تومن|تومان/.test(t)) needs.budgetMax = money; // a bare answer to the budget question
  }
  if (Object.keys(needs).length || /می ?خوام|می ?خواستم|دنبال|پیشنهاد|بخرم|خرید|لازم دارم|نیاز دارم|کمکم کن انتخاب/.test(t)) return { intent: "shop", ...base };
  const topic = v.topics.find((x) => t.includes(fa(x))) ?? (/قیمت|موجودی|به ?روز/.test(t) ? "قیمت و موجودی" : /عکس|تصویر/.test(t) ? "تصویر ارسالی" : undefined);
  if (topic) return { intent: "knowledge", topic, ...base };
  if (productRefs.length) return { intent: "support", ...base };
  return { intent: "unknown", ...base };
}

/** New message needs on top of the session needs (DS-24): new values replace old ones per field. */
export function mergeNeeds(prev: Needs, next: Needs): Needs {
  const out: Needs = { ...prev };
  if (next.category && next.category !== prev.category) {
    // A different product type: keep only budget-independent context.
    return { ...next };
  }
  for (const [k, v] of Object.entries(next)) if (v !== undefined && !(Array.isArray(v) && !v.length)) (out as Record<string, unknown>)[k] = v;
  return out;
}
