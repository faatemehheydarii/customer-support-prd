import "server-only";
import { ACCESSORY, toLatin } from "./words";
import { digikala, divar, torob, type Item } from "./services";
import type { Answer, Msg } from "./agent";
import type { PlanPart } from "./plan";
import { reasons } from "./why";

/**
 * «Sell my phone, what should I buy?» (judges' scenario, Dec 17): one service's answer feeds the next.
 * 1. Divar: what the person's phone sells for (similar ads, middle of the market).
 * 2. Budget = that price + the money they add.
 * 3. Digikala + Torob: new phones up to that budget, one strong pick per brand.
 * 4. Follow-up «کارکرده؟»: back to Divar for used phones in the same budget, compared with the new picks.
 * 5. Follow-up «متن آگهی»: the ad for their own phone, priced from step 1.
 * Every number comes from a live search; nothing is invented. If a search fails, the answer says which and keeps the rest.
 */
const PHONE = /(آیفون|ایفون|iphone|سامسونگ|گلکسی|galaxy|شیائومی|ردمی|redmi|پوکو|poco|گوگل پیکسل|پیکسل)/i;
const TAG = "ارتقای گوشی";
const MID = /poco|پوکو|redmi|ردمی|galaxy a|گلکسی a|\ba\d{2}\b|note/i;
/** Flagships: where camera and battery really step up. */
const FLAG = /pro|ultra|max|پرو|اولترا|مکس|galaxy s\d|گلکسی s|s2\d|pixel|پیکسل|xiaomi 1\d|شیائومی 1\d|1\dT|آیفون 1[5-9]|iphone 1[5-9]|آیفون ۱[۵-۹]/i;
const fa = (n: number) => n.toLocaleString("fa-IR");
const mil = (n: number) => `${fa(Math.round(n / 1e5) / 10)} میلیون`;

export function wantsUpgrade(msgs: Msg[]): boolean {
  const last = msgs[msgs.length - 1]?.text ?? "";
  if (msgs.some((m) => m.role === "assistant" && m.text.includes(`[plan] ${TAG}`))) return /کارکرده|دست ?دوم|استوک|آگهی|لینک خرید|بخرم|بهتر/.test(last);
  return PHONE.test(last) && /بفروش|فروش/.test(last) && /بخرم|ارتقا|روش|اضافه|بذارم|بزارم|عوض/.test(last);
}

type Mine = { name: string; query: string; model: string; storage?: number; battery?: number; extra: number };
function readMine(text: string): Mine {
  const t = toLatin(text);
  const brand = t.match(PHONE)?.[1] ?? "گوشی";
  const isApple = /آیفون|ایفون|iphone/i.test(brand);
  const model = (t.match(new RegExp(`${brand}\\s*([a-zA-Z]?\\d{1,3}[a-zA-Z]?(?:\\s*(?:پرو|مکس|پلاس|مینی|اولترا|pro|max|plus|mini|ultra))*)`, "i"))?.[1] ?? "").trim();
  const storage = Number(t.match(/(\d{2,4})\s*گیگ/)?.[1]) || undefined;
  const battery = Number(t.match(/(\d{2,3})\s*(?:درصد|%)/)?.[1]) || undefined;
  const extra = Number(t.match(/([\d.]+)\s*میلیون\s*(?:هم|تومن|تومان)?\s*(?:روش|اضافه|بذارم|بزارم|می‌ذارم|میذارم)/)?.[1] ?? t.match(/(?:روش|اضافه)\D{0,12}([\d.]+)\s*میلیون/)?.[1] ?? 0) * 1e6;
  const brandWord = isApple ? "آیفون" : brand;
  const faModel = model.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const name = [brandWord, faModel, storage ? `${fa(storage)} گیگ` : ""].filter(Boolean).join(" ");
  return { name, query: [brandWord, model, storage ? `${storage}` : ""].filter(Boolean).join(" "), model, storage, battery, extra };
}

const settle = <X,>(p: Promise<X>) => p.catch(() => null);
const quart = (xs: number[], q: number) => xs[Math.min(xs.length - 1, Math.floor(q * xs.length))];
const isPhone = (x: Item) => /گوشی|موبایل|آیفون|iphone|galaxy|گلکسی|شیائومی|xiaomi|redmi|poco|پیکسل/i.test(x.title) && !ACCESSORY.test(x.title) && !/گلس|کابل|هندزفری|ساعت|تبلت|باتری\s/.test(x.title);

async function market(m: Mine) {
  const ads = await settle(divar(m.query));
  if (!ads) return null;
  const want = m.model ? m.model.split(/\s/)[0] : "";
  const variant = /پرو|مکس|پلاس|مینی|pro|max|plus|mini/i;
  const same = ads.filter((x) => x.price && x.price > 1e6 && (!want || toLatin(x.title).includes(want)) && (variant.test(m.model) || !variant.test(x.title)) && !/خریدار|معاوضه|تعمیر|قطعات/.test(x.title));
  const prices = same.map((x) => x.price!).sort((a, b) => a - b);
  if (prices.length < 3) return { ads: same, low: 0, mid: prices[0] ?? 0, high: 0, n: prices.length };
  // a weaker battery sells a little under the middle of the market
  const k = m.battery && m.battery < 85 ? 0.95 : 1;
  return { ads: same, low: Math.round(quart(prices, 0.25) * k), mid: Math.round(quart(prices, 0.5) * k), high: Math.round(quart(prices, 0.75) * k), n: prices.length };
}

export async function upgradeTurn(msgs: Msg[]): Promise<Answer> {
  const firstAsk = msgs.find((m) => m.role === "user" && PHONE.test(m.text) && /بفروش|فروش/.test(m.text))?.text ?? msgs[msgs.length - 1].text;
  const last = msgs[msgs.length - 1].text;
  const mine = readMine(firstAsk);
  const camera = /دوربین/.test(firstAsk), battery = /باتری/.test(firstAsk);
  const prior = msgs.some((m) => m.role === "assistant" && m.text.includes(`[plan] ${TAG}`));
  const mk = await market(mine);
  const sellFor = mk?.mid ?? 0;
  const budgetTotal = sellFor + mine.extra;

  // 5 — the ad for their phone
  if (prior && /آگهی/.test(last)) {
    const parts = [mine.name, mine.battery ? `باتری ${fa(mine.battery)}٪` : "", "سالم"].filter(Boolean);
    return {
      kind: "listing", chips: [mine.name, "آگهی دیوار"], title: "متن آگهی آماده است. هر جا لازم است عوضش کنید:",
      adTitle: parts.join("، "),
      adText: `${mine.name}${mine.battery ? `، سلامت باتری ${fa(mine.battery)} درصد` : ""}. بدون تعمیر، همه‌چیز سالم کار می‌کند. قیمت با توجه به آگهی‌های مشابه تعیین شده.`,
      price: sellFor ? Math.round(sellFor / 1e5) * 1e5 : null, postUrl: "https://divar.ir/new",
      next: /لینک/.test(last) ? ["لینک خرید گزینه‌ی پیشنهادی رو دوباره نشون بده"] : [],
    };
  }

  if (!sellFor) return { kind: "message", chips: [mine.name, "دیوار"], text: mk ? `برای ${mine.name} آگهی مشابه کافی در دیوار پیدا نکردم که قیمت مطمئن بدهم. مدل را دقیق‌تر بنویسید (مثلاً «آیفون ۱۳ ۱۲۸ گیگ»).` : "اتصال ما به دیوار همین الان جواب نداد و در دست بررسی است. بدون قیمت گوشی شما بودجه‌ی خرید را حدس نمی‌زنم؛ چند دقیقه‌ی دیگر دوباره بپرسید. تا آن موقع می‌توانم قیمت گوشی‌های نو را در دیجی‌کالا و ترب نشان بدهم.", next: mk ? [] : [`گوشی نو تا ${mil(mine.extra || 30e6)}`] };

  const sellPart: PlanPart = { key: "sell", title: `${mine.name} شما: حدود ${mil(mk!.low || sellFor)} تا ${mil(mk!.high || sellFor)}`, note: `از ${fa(mk!.n)} آگهی مشابه در دیوار${mine.battery ? ` · با باتری ${fa(mine.battery)}٪ حدود ${mil(sellFor)} منطقی است` : ""}`, items: mk!.ads.slice(0, 3) };
  const budgetPart: PlanPart = { key: "budget", title: `بودجه‌ی خرید: حدود ${mil(budgetTotal)}`, note: `${mil(sellFor)} از فروش${mine.extra ? ` + ${mil(mine.extra)} شما` : ""}`, items: [] };

  // 4 — used phones in the same budget
  if (prior && /کارکرده|دست ?دوم|استوک/.test(last)) {
    const isApple = /آیفون/.test(mine.name);
    const qs = isApple ? ["آیفون ۱۵ پرو", "آیفون ۱۵", "آیفون ۱۴ پرو"] : ["گلکسی S24", "گلکسی S23 اولترا", "شیائومی ۱۴"];
    const got = await Promise.all(qs.map((q) => settle(divar(q))));
    const used = got.flat().filter((x): x is Item => !!x && !!x.price && x.price <= budgetTotal && x.price >= budgetTotal * 0.7 && !/خریدار|معاوضه|تعمیر|قطعات|اقساط|قسطی|خرید|پی ?دی|اسنپ ?پی|ترب ?پی/.test(x.title));
    const seen = new Set<string>();
    const pick = used.sort((a, b) => b.price! - a.price!).filter((x) => !seen.has(x.title) && seen.add(x.title)).slice(0, 4);
    if (!pick.length) return { kind: "message", chips: ["کارکرده", mil(budgetTotal)], text: got.every((x) => x === null) ? "اتصال ما به دیوار همین الان جواب نداد و در دست بررسی است؛ گزینه‌های نوی قبلی سر جایشان است. چند دقیقه‌ی دیگر دوباره بپرسید." : `در دیوار کارکرده‌ی تمیزی در بودجه‌ی ${mil(budgetTotal)} پیدا نکردم که از گزینه‌های نو بهتر باشد. پیشنهاد قبلی (نو، با گارانتی) هنوز انتخاب امن‌تری است.`, next: ["خب پس متن آگهی گوشیم رو آماده کن"] };
    return {
      kind: "plan", chips: ["کارکرده", `تا ${mil(budgetTotal)}`, "دیوار"], title: `${TAG}: کارکرده یا نو؟`,
      intro: "دوباره به دیوار برگشتم و کارکرده‌های همین بودجه را پیدا کردم تا کنار گزینه‌های نو بگذارید.",
      parts: [
        { key: "sell", title: "کارکرده در دیوار، در همین بودجه", note: "قبل از خرید، سلامت باتری و اصالت قطعات را حضوری چک کنید", items: pick.map((x) => ({ ...x, why: ["در بودجه‌ی شما"] })) },
        { key: "budget", title: FLAG.test(pick[0].title) && !MID.test(pick[0].title) ? "پیشنهاد من: کارکرده‌ی پرچم‌دار" : "مقایسه", note: FLAG.test(pick[0].title) && !MID.test(pick[0].title) ? `با همین بودجه در دیوار «${pick[0].title}» حدود ${mil(pick[0].price!)} است؛ یک گوشی پرچم‌دار با دوربین و باتری بهتر از گوشی‌های نوی هم‌قیمت. ریسکش این است که گارانتی ندارد: قبل از خرید سلامت باتری و اصالت قطعات را حضوری چک کنید.` : "کارکرده معمولاً با همین پول یک نسل بالاتر است ولی گارانتی ندارد. اگر گارانتی مهم‌تر است، گزینه‌ی نو را نگه دارید.", items: [] },
      ],
      next: ["خب پس متن آگهی گوشیم رو آماده کن و لینک خرید گزینه پیشنهادی رو بده."],
    };
  }

  // 1–3 — new phones up to the budget, one per brand
  const qs = ["گوشی آیفون", "گوشی سامسونگ گلکسی", "گوشی شیائومی"];
  const res = await Promise.all(qs.flatMap((q) => [settle(digikala(q, budgetTotal)), settle(torob(q, budgetTotal))]));
  const pool = res.flat().filter((x): x is Item => !!x && !!x.price && x.price <= budgetTotal && x.price >= budgetTotal * 0.6 && isPhone(x));
  const brandOf = (t: string) => (/آیفون|iphone/i.test(t) ? "apple" : /سامسونگ|گلکسی|galaxy/i.test(t) ? "samsung" : /شیائومی|xiaomi|redmi|poco|ردمی|پوکو/i.test(t) ? "xiaomi" : "other");
  const best = new Map<string, Item>();
  for (const x of pool.sort((a, b) => b.price! - a.price!)) if (!best.has(brandOf(x.title))) best.set(brandOf(x.title), x);
  const strong = new Map<string, Item>();
  for (const x of pool.filter((y) => FLAG.test(y.title) && !MID.test(y.title))) if (!strong.has(brandOf(x.title))) strong.set(brandOf(x.title), x);
  const picks = reasons([...(strong.size ? strong : best).values()].slice(0, 3), { max: budgetTotal, priority: "quality" });
  const shopsDown = res.every((x) => x === null);
  const verdict = !strong.size && picks.length
    ? `صادقانه: با این بودجه گوشی نویی پیدا نکردم که${camera ? " دوربینش" : ""}${camera && battery ? " و" : ""}${battery ? " باتری‌اش" : ""} واقعاً از ${mine.name} بهتر باشد؛ گزینه‌های نوی این بودجه میان‌رده‌اند. خریدن نو الان ارزش ارتقا ندارد. یا یک پرچم‌دار کارکرده‌ی تمیز ببینید، یا ${mine.battery && mine.battery < 90 ? "فقط باتری را عوض کنید و " : ""}فعلاً صبر کنید.`
    : mine.battery && mine.battery >= 85
    ? `باتری ${fa(mine.battery)}٪ هنوز سالم است. ارتقا وقتی ارزش دارد که گوشی جدید${camera ? " در دوربین" : ""}${camera && battery ? " و" : ""}${battery ? " در باتری" : ""} واقعاً یک پله بالاتر باشد؛ اگر فقط باتری اذیت می‌کند، تعویض باتری خیلی ارزان‌تر از گوشی تازه است.`
    : "باتری گوشی شما افت کرده؛ ارتقا یا دست‌کم تعویض باتری منطقی است.";
  return {
    kind: "plan", chips: [mine.name, mine.battery ? `باتری ${fa(mine.battery)}٪` : "", mine.extra ? `+${mil(mine.extra)}` : "", camera ? "دوربین" : "", battery ? "باتری" : ""].filter(Boolean), title: `${TAG}: بودجه حدود ${mil(budgetTotal)}`,
    intro: "اول قیمت گوشی شما را از آگهی‌های دیوار درآوردم، بعد بودجه را حساب کردم و گوشی‌های همین بودجه را در دیجی‌کالا و ترب سنجیدم.",
    notice: shopsDown ? "اتصال ما به دیجی‌کالا و ترب همین الان جواب نداد و در دست بررسی است. قیمت فروش گوشی شما و بودجه آماده است؛ چند دقیقه‌ی دیگر دوباره بپرسید تا گزینه‌های خرید را هم بیاورم." : undefined,
    parts: [sellPart, budgetPart, { key: "buy", title: "نو، در همین بودجه", note: strong.size ? "پرچم‌دارهایی که در بودجه جا می‌شوند" : "بهترین گزینه‌های نو در بودجه (میان‌رده)", items: picks }, { key: "budget", title: "ارزش ارتقا؟", note: verdict, items: [] }],
    next: ["اگه گوشی کارکرده تمیز هم بخوام بخرم، با همین پول گزینه بهتری دارم؟", "خب پس متن آگهی گوشیم رو آماده کن و لینک خرید گزینه پیشنهادی رو بده."],
  };
}
