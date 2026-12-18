import "server-only";
import { z } from "zod";
import { budget, clean, isSell, nounOf, toLatin, ACCESSORY } from "./words";
import { digikala, divar, geocode, hafez, jabama, places, snappfood, torob, type Item } from "./services";
import { plan as planTurn, wantsPlan, type PlanAnswer, type PlanForm } from "./plan";
import { reasons, type Prefs } from "./why";
import { upgradeTurn, wantsUpgrade } from "./upgrade";
import { bundleTurn, wantsBundle, type BundleAnswer, type BundleForm } from "./bundle";
export type { Prefs };

// Jooya's live agent (Ava, Dec 14). One turn: read the conversation (and a photo, if any), decide what the person
// wants, ask once with a real form when something essential is missing, then call the right Iranian service.
// The person sees what was understood and the results — never which service answered or how long it took.

export type Msg = { role: "user" | "assistant"; text: string; image?: string };
export type Area = { name: string; lat: number; lng: number };
export type FormField =
  | { key: string; type: "choice"; label: string; groups: { title: string; options: string[] }[]; other: boolean }
  | { key: string; type: "number"; label: string; unit: string; min: number; max: number }
  | { key: string; type: "text"; label: string; optional: boolean };
export type Answer =
  | PlanAnswer | PlanForm | BundleAnswer | BundleForm
  | { kind: "form"; topic: "sell" | "product"; cta: string; chips: string[]; title: string; fields: FormField[] }
  | { kind: "results"; chips: string[]; title: string; items: Item[]; map?: { points: { lat: number; lng: number; label: string }[]; me?: { lat: number; lng: number }; line?: { lat: number; lng: number }[] }; range?: { low: number; mid: number; high: number; n: number }; next: string[] }
  | { kind: "poem"; chips: string[]; title: string; couplets: string[]; url: string; next: string[] }
  | { kind: "message"; chips: string[]; text: string; next: string[] }
  | { kind: "listing"; chips: string[]; title: string; adTitle: string; adText: string; price: number | null; postUrl: string; next: string[] };

const DOMAINS = ["product", "sell", "food", "place", "route", "travel", "poem", "chat"] as const;
const planSchema = z.object({
  domain: z.enum(DOMAINS),
  query: z.string().default(""),
  category: z.string().nullish(),
  budgetMax: z.number().nullish(),
  brand: z.string().nullish(),
  ageYears: z.number().nullish(),
  near: z.string().nullish(),
  from: z.string().nullish(),
  to: z.string().nullish(),
  reply: z.string().nullish(),
  chips: z.array(z.string()).default([]),
});
type Plan = z.infer<typeof planSchema>;

const APPLIANCE_BRANDS = [
  { title: "ایرانی", options: ["اسنوا", "پاکشوما", "امرسان", "الکترواستیل", "دوو", "هیمالیا", "پارس خزر", "جی‌پلاس"] },
  { title: "خارجی", options: ["ال‌جی", "سامسونگ", "بوش", "سیمنس", "وستینگهاوس", "هایسنس", "بکو", "ایکس‌ویژن"] },
];

/* ---------- understanding ---------- */
async function llmPlan(msgs: Msg[], area: Area): Promise<Plan | null> {
  const key = process.env.MODEL_API_KEY, base = process.env.MODEL_BASE_URL;
  if (process.env.MODEL_PROVIDER === "fake" || !key || !base) return null;
  const sys = [
    "You read a Persian conversation with Jooya, a conversational search engine for everyday needs in Iran. Decide what the LAST user turn wants, using earlier turns only for context (the person may switch topic at any time). Reply with JSON only.",
    'Schema: {"domain":"product|sell|food|place|route|travel|poem|chat","query":string,"category"?:string,"budgetMax"?:number,"brand"?:string,"ageYears"?:number,"near"?:string,"from"?:string,"to"?:string,"reply"?:string,"chips":string[]}',
    "product = wants to buy or compare prices of a product (query: the product words only, e.g. «یخچال ساید بای ساید ال‌جی»). sell = wants to sell something they own second-hand (category = the item, brand, ageYears in years). food = any dish, meal or restaurant food to eat or order, even when only the dish is named (برگر، پیتزا، ساندویچ، کباب، سوشی، جوجه) — query: the dish or kind. place = find physical places near them or near a named place (category: the kind of place in Persian, e.g. «سینما», «کفش فروشی», «داروخانه»; near: a named place if given). route = going from one place to another, optionally looking for places on the way (from, to, category). travel = trip, stay, villa or hotel (query: the full Persian request). poem = Hafez fortune or poetry. chat = anything else (reply: one short, honest Persian sentence: what Jooya can or cannot do for it; never claim to know anything about the user, their accounts, orders or requests; never introduce yourself or use a name).",
    "budgetMax in Toman (۶۰ میلیون = 60000000, ۵۰۰ هزار = 500000). chips: 2-5 very short Persian tags of what you understood (e.g. «سینما», «نزدیک شهرک غرب»). Only what the person said; never invent brands, ages or budgets.",
    `The person's area is ${area.name}. If they attached a photo, identify the product in it and use domain product with query = the product name/type in Persian.`,
  ].join("\n");
  const history = msgs.slice(-8).map((m) => (m.image && m === msgs[msgs.length - 1]
    ? { role: m.role, content: [{ type: "text", text: m.text || "این کالا را پیدا کن" }, { type: "image_url", image_url: { url: m.image } }] }
    : { role: m.role, content: m.text }));
  try {
    const r = await fetch(`${base.replace(/\/$/, "")}/chat/completions`, {
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: process.env.MODEL_NAME ?? "openai/gpt-4.1-mini", temperature: 0.1, response_format: { type: "json_object" }, messages: [{ role: "system", content: sys }, ...history] }),
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) return null;
    const text: string = (await r.json())?.choices?.[0]?.message?.content ?? "";
    return planSchema.parse(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
  } catch { return null; }
}

const MONEY = /وام|قسط|اقساط|بانک|بیمه|حساب بانکی|کارت به کارت|انتقال پول|سهام|بورس|کریپتو|مالیات|چک برگشتی|اعتبار خرید/;
const APPLIANCE = /یخچال|فریزر|لباسشویی|ظرفشویی|اجاق|گاز|تلویزیون|کولر|جاروبرقی|مایکروویو|ماکروویو|بخاری|لوازم خانگی/;
const PLACE_KINDS = ["سینما", "داروخانه", "بیمارستان", "کافه", "رستوران", "پمپ بنزین", "بانک", "عابر بانک", "کتاب فروشی", "کتابفروشی", "کفش فروشی", "کفش‌فروشی", "لباس فروشی", "نانوایی", "سوپرمارکت", "پارک", "باشگاه", "آرایشگاه", "تعمیرگاه", "مترو", "هتل", "موزه", "شیرینی فروشی", "میوه فروشی", "قنادی", "پیتزا فروشی", "فروشگاه"];

/** Without a model: words-based reading, good for the common cases and for the demo offline. */
export function rulePlan(msgs: Msg[]): Plan {
  const last = msgs[msgs.length - 1]?.text ?? "";
  const prevSell = msgs.slice(0, -1).some((m) => m.role === "assistant" && m.text.startsWith("[form:sell]"));
  const prevAsk = msgs[msgs.length - 2];
  if (prevAsk?.role === "assistant" && prevAsk.text.startsWith("[form:product]")) {
    const thread = msgs.filter((m) => m.role === "user").map((m) => m.text).join(" ");
    const noun = nounOf(thread);
    return { domain: "product", query: noun ?? clean(thread), category: noun, budgetMax: budget(thread), chips: [] };
  }
  const route = last.match(/از\s+(.+?)\s+(?:برم|بریم|برگردم|برسم|تا|به)\s+(.+?)(?:\s+(?:و|،)|$)/);
  const kind = PLACE_KINDS.find((k) => last.includes(k)) ?? (/کفش/.test(last) && /فروشی|مغازه|حضوری/.test(last) ? "کفش فروشی" : null);
  if (/فال|حافظ/.test(last)) return { domain: "poem", query: "", chips: ["فال حافظ"] };
  if (isSell(last) || (prevSell && /سال|برند|مدل/.test(last))) {
    const thread = msgs.filter((m) => m.role === "user").map((m) => m.text).join(" ");
    const n = (x: string) => x.replace(/[\u200c\s-]/g, "");
    const brand = APPLIANCE_BRANDS.flatMap((g) => g.options).find((b) => n(thread).includes(n(b))) ?? thread.match(/برند:\s*([^·،]+)/)?.[1]?.trim() ?? null;
    const age = Number(toLatin(thread).match(/(\d+)\s*سال/)?.[1]) || null;
    const cat = nounOf(last) ?? msgs.map((m) => nounOf(m.text)).find(Boolean) ?? "وسیله";
    return { domain: "sell", query: clean(thread), category: cat, brand, ageYears: age, chips: [cat, "فروش در دیوار"] };
  }
  if (route && /مترو|میدان|خونه|خانه|ایستگاه/.test(last)) return { domain: "route", query: last, from: route[1], to: route[2], category: kind, chips: [`از ${route[1]}`, `تا ${route[2]}`, ...(kind ? [kind] : [])] };
  if (/سفر|ویلا|اقامت|هتل|سوئیت|شمال|کیش|مشهد/.test(last)) return { domain: "travel", query: last, chips: ["سفر و اقامت"] };
  if (/فست[\u200c ]?فود|برگر|پیتزا|غذا|سفارش غذا|ساندویچ|کباب|سوشی/.test(last) && !kind?.includes("فروشی")) {
    const q = ["برگر", "پیتزا", "ساندویچ", "کباب", "سوشی"].find((w) => last.includes(w)) ?? "فست فود";
    return { domain: "food", query: q, budgetMax: budget(last), chips: [q, ...(budget(last) ? [`تا ${(budget(last)! / 1000).toLocaleString("fa-IR")} هزار تومان`] : [])] };
  }
  if (kind || /نزدیک|اطراف|کجاست|کجان|کجا/.test(last)) {
    const cat = kind ?? clean(last).split(" ")[0] ?? last;
    const near = last.match(/نزدیک\s+(?!من|م\b)(.+?)(?:\s+(?:کجا|رو|را)|$)/)?.[1] ?? null;
    return { domain: "place", query: cat, category: cat, near, chips: [cat, near ? `نزدیک ${near}` : "نزدیک شما"] };
  }
  const max = budget(last);
  const noun = nounOf(last);
  if (!noun && clean(last).length < 2) return { domain: "chat", query: "", reply: null, chips: [] };
  return { domain: "product", query: clean(last) || last, category: noun, budgetMax: max, chips: [noun ?? clean(last), ...(max ? [`تا ${(max / 1e6).toLocaleString("fa-IR")} میلیون`] : [])] };
}

/* ---------- acting ---------- */
const relevant = (items: Item[], noun: string | null | undefined, q: string) => {
  const want = noun ? noun.split(" ")[0] : null;
  return items.filter((it) => (!want || it.title.includes(want)) && (ACCESSORY.test(q) || !ACCESSORY.test(it.title)));
};
const settled = async <X,>(p: Promise<X>) => p.then((v) => ({ ok: true as const, v })).catch(() => ({ ok: false as const }));

const MORE = /(۳|3|سه)\s*(تا|تای)?\s*(پیشنهاد|گزینه|مورد)?\s*(ی)?\s*دیگه|پیشنهاد(های)? دیگه|گزینه(های)? دیگه|بیشتر نشون/;
/**
 * «۳ پیشنهاد دیگه» (Ava, Dec 17): ask the previous question again, leave out everything already shown, return the
 * next three. Works for list answers (shopping, food, places).
 */
async function more(msgs: Msg[], area: Area, prefs: Prefs): Promise<Answer> {
  const key = (t: string) => t.trim().slice(0, 140);
  const seen = new Set<string>();
  // walk back over earlier «more» rounds to the question that started the list
  let at = msgs.length - 1;
  for (;;) {
    let i = at - 1;
    while (i >= 0 && !(msgs[i].role === "assistant" && /^\[(results|sell)\]/.test(msgs[i].text))) i--;
    if (i < 1) return { kind: "message", chips: [], text: "اول بگویید دنبال چه هستید تا چند پیشنهاد بیاورم.", next: [] };
    msgs[i].text.split(":").slice(1).join(":").split("،").map(key).filter(Boolean).forEach((t) => seen.add(t));
    at = i;
    if (!(msgs[i - 1].role === "user" && MORE.test(msgs[i - 1].text))) break;
    at = i - 1;
  }
  const again = await agent(msgs.slice(0, at), area, prefs, seen);
  if (again.kind !== "results") return again;
  const fresh = again.items.filter((x) => !seen.has(key(x.title))).slice(0, 3);
  if (!fresh.length) return { kind: "message", chips: again.chips, text: "گزینه‌ی تازه‌ی دیگری پیدا نکردم؛ همان‌هایی که دیدید بهترین نتیجه‌ها بودند. با کلمه‌ی دیگری بپرسید یا بودجه را عوض کنید.", next: [] };
  return { ...again, title: "۳ پیشنهاد دیگر", items: fresh, range: undefined, next: ["۳ پیشنهاد دیگه", ...again.next.filter((n) => !MORE.test(n)).slice(0, 1)] };
}

export async function agent(msgs: Msg[], area: Area, prefs: Prefs = {}, skip?: Set<string>): Promise<Answer> {
  const last = msgs[msgs.length - 1];
  if (!skip && last?.role === "user" && MORE.test(last.text) && last.text.length < 40) return more(msgs, area, prefs);
  if (last?.image && !process.env.MODEL_API_KEY) {
    return { kind: "message", chips: ["عکس"], text: "عکس را گرفتم، ولی الان نمی‌توانم عکس را بخوانم. اسم یا مدل کالا را بنویسید تا قیمتش را پیدا کنم.", next: [] };
  }
  const sold = msgs.some((m) => m.role === "assistant" && (m.text.startsWith("[form:sell]") || m.text.startsWith("[sell]")));
  if (sold && /متن آگهی|آگهی(ش)? ?(رو|را)? ?(بنویس|بذار|بزار|ثبت|کن)|ثبت (در|تو) دیوار|آگهیش کن/.test(last?.text ?? "")) return listing(msgs);
  if (!last.image && wantsBundle(msgs)) return bundleTurn(msgs);
  if (!last.image && wantsUpgrade(msgs)) return upgradeTurn(msgs);
  if (!last.image && wantsPlan(msgs)) return planTurn(msgs, { lat: area.lat, lng: area.lng }, area.name);
  const asked = msgs[msgs.length - 2];
  const afterProductForm = asked?.role === "assistant" && asked.text.startsWith("[form:product]");
  const plan = afterProductForm ? rulePlan(msgs) : (await llmPlan(msgs, area)) ?? rulePlan(msgs);
  if (plan.domain === "product" && FOOD.test(plan.query + " " + (plan.category ?? "")) && !/کتاب|اسنک|کیک|نان|بسته|گرم/.test(last.text)) plan.domain = "food";
  const chips = plan.chips.slice(0, 5);
  const me = { lat: area.lat, lng: area.lng };

  switch (plan.domain) {
    case "poem": {
      const r = await settled(hafez());
      if (!r.ok) return fail(chips);
      return { kind: "poem", chips, title: r.v.title, couplets: r.v.couplets, url: r.v.url, next: ["یه فال دیگه", "معنی این غزل چیه؟"] };
    }
    case "sell": {
      if (!plan.brand || !plan.ageYears) {
        {
          return {
            kind: "form", topic: "sell", cta: "قیمت‌گذاری کن", chips: [plan.category ?? "فروش", "فروش در دیوار"], title: `برای قیمت‌گذاری ${plan.category ?? "وسیله"}، این‌ها را بگویید:`,
            fields: [
              ...(!plan.brand ? [{ key: "brand", type: "choice" as const, label: "برند", groups: APPLIANCE_BRANDS, other: true }] : []),
              ...(!plan.ageYears ? [{ key: "age", type: "number" as const, label: "چند سال کار کرده؟", unit: "سال", min: 0, max: 40 }] : []),
              { key: "model", type: "text" as const, label: "مدل یا حجم (اختیاری)، مثلاً ساید بای ساید یا ۲۴ فوت", optional: true },
            ],
          };
        }
      }
      const words = [plan.category ?? "", plan.brand ?? "", plan.query.includes("ساید") ? "ساید" : ""].filter(Boolean).join(" ").trim();
      const r = await settled(divar(words || plan.query));
      if (!r.ok) return fail(chips);
      const seenAd = new Set<string>();
      const items = relevant(r.v, plan.category, plan.query).filter((x) => x.price && usedAd(x.title) && !seenAd.has(`${x.title}|${x.price}`) && seenAd.add(`${x.title}|${x.price}`));
      const prices = items.map((x) => x.price!).sort((a, b) => a - b);
      const at = (p: number) => prices[Math.min(prices.length - 1, Math.floor(p * prices.length))];
      // Older appliances sell below the market middle: a light age discount, stated as an estimate.
      const age = plan.ageYears ?? 0, k = age > 10 ? 0.8 : age > 5 ? 0.9 : 1;
      return {
        kind: "results", chips: [plan.category ?? "", plan.brand ?? "", plan.ageYears ? `${plan.ageYears.toLocaleString("fa-IR")} سال کار` : "", "دیوار"].filter(Boolean),
        title: items.length ? `آگهی‌های مشابه در تهران` : "آگهی مشابهی پیدا نشد",
        items: items.slice(0, 9), next: ["متن آگهی رو برام بنویس", "قیمت نوِ همین مدل چنده؟"],
        ...(prices.length >= 3 && at(0.75) > at(0.25) ? { range: { low: Math.round(at(0.25) * k), mid: Math.round(at(0.5) * k), high: Math.round(at(0.75) * k), n: prices.length } } : {}),
      };
    }
    case "food": {
      const dish = plan.query || "فست فود";
      const r = await settled(snappfood(dish, me));
      // «زیر ۳۰۰ تومن» in speech means 300 thousand toman.
      const cap = plan.budgetMax && plan.budgetMax < 5000 ? plan.budgetMax * 1000 : plan.budgetMax;
      const all = r.ok ? r.v : [];
      const under = all.filter((x) => !cap || !x.price || x.price <= cap);
      const items = reasons(under.length ? under : all, { max: cap, priority: prefs.priority });
      const over = cap && !under.length && all.length > 0;
      if (items.length) return { kind: "results", chips, title: over ? `در بودجه‌ی ${million(cap ?? 0)} تومان چیزی پیدا نشد؛ این‌ها نزدیک‌ترین قیمت‌ها هستند` : `رستوران‌های باز که به ${area.name} می‌فرستند`, items, next: ["ارزون‌ترش رو بگو", "پیتزا چی؟", "کافه‌های نزدیکم کجان؟"] };
      // No delivery answer: show the places on the map that serve it, so the person still has somewhere to go.
      const near = await settled(places(dish, me, 3));
      if (!near.ok || !near.v.length) return { kind: "results", chips, title: "الان رستوران بازی با این مشخصات پیدا نکردم", items: [], next: ["فست فود چی؟", "کافه‌های نزدیکم کجان؟"] };
      return { kind: "results", chips, title: `${dish} نزدیک ${area.name}`, items: near.v, map: { me, points: near.v.filter((x) => x.lat).map((x) => ({ lat: x.lat!, lng: x.lng!, label: x.title })) }, next: ["ارزون‌ترش رو بگو", "کافه‌های نزدیکم کجان؟"] };
    }
    case "place": {
      const center = plan.near ? (await settled(geocode(plan.near, me))) : null;
      const at = center && center.ok && center.v ? center.v : me;
      // «فروشگاه حضوری نزدیکم داره؟» after a product: look for shops of that thing, not any shop (Ava, Dec 17).
      const thing = [...msgs].reverse().map((m) => nounOf(m.text)).find(Boolean) ?? null;
      const generic = !plan.category || /^(فروشگاه|مغازه)$/.test(plan.category.trim()) || /حضوری/.test(last.text);
      const kind = generic && thing ? (APPLIANCE.test(thing) ? "فروشگاه لوازم خانگی" : `فروشگاه ${thing}`) : plan.category || plan.query;
      const got = await settled(places(kind, at, 3));
      if (!got.ok) return fail(chips);
      const words = kind.replace(/^فروشگاه\s*/, "").split(/\s/).filter((w) => w.length > 2);
      const head = words[0] ?? kind.split(/\s/)[0];
      // only real places of that kind, near enough to drive to: no neighbourhood names, nothing in another city
      const near = got.v.filter((x) => !/^محله\s/.test(x.title) && (!x.lat || !x.lng || Math.hypot(x.lat - at.lat, x.lng - at.lng) < 0.3));
      const named = near.filter((x) => words.some((w) => `${x.title} ${x.meta ?? ""}`.includes(w)) || x.title.includes(head));
      const r = { ok: true as const, v: reasons(named.length >= 2 || generic ? named : near, { from: at }) };
      return { kind: "results", chips, title: r.v.length ? `${kind} ${plan.near ? `نزدیک ${plan.near}` : `نزدیک ${area.name}`}` : `${kind} در این محدوده پیدا نشد`, items: r.v, map: { me: plan.near ? undefined : me, points: r.v.filter((x) => x.lat).map((x) => ({ lat: x.lat!, lng: x.lng!, label: x.title })) }, next: [`${kind} دیگه‌ای دورتر`, "مسیرش رو نشون بده"] };
    }
    case "route": {
      const [a, b] = await Promise.all([settled(geocode(plan.from ?? "", me)), settled(geocode(plan.to ?? "", me))]);
      if (!a.ok || !b.ok || !a.v || !b.v) return { kind: "message", chips, text: "مبدأ یا مقصد را روی نقشه پیدا نکردم. اسم ایستگاه یا محله را دقیق‌تر بنویسید.", next: [] };
      const box = { n: Math.max(a.v.lat, b.v.lat) + 0.01, s: Math.min(a.v.lat, b.v.lat) - 0.01, w: Math.min(a.v.lng, b.v.lng) - 0.012, e: Math.max(a.v.lng, b.v.lng) + 0.012 };
      const mid = { lat: (a.v.lat + b.v.lat) / 2, lng: (a.v.lng + b.v.lng) / 2 };
      const kind = plan.category;
      const r = kind ? await settled(places(kind, mid, 4, box)) : null;
      const items = r && r.ok ? r.v : [];
      return {
        kind: "results", chips, title: kind ? (items.length ? `${kind} در مسیر ${a.v.name} تا ${b.v.name}` : `${kind} در این مسیر پیدا نشد`) : `مسیر ${a.v.name} تا ${b.v.name}`,
        items, map: { line: [a.v, b.v], points: [{ ...a.v, label: a.v.name }, { ...b.v, label: b.v.name }, ...items.filter((x) => x.lat).map((x) => ({ lat: x.lat!, lng: x.lng!, label: x.title }))] },
        next: ["با مترو چقدر طول می‌کشه؟", "یه کافه هم سر راهم باشه"],
      };
    }
    case "travel": {
      const r = await settled(jabama(plan.query || last.text));
      if (!r.ok) return fail(chips);
      return { kind: "results", chips: r.v.understood.length ? r.v.understood.slice(0, 5) : chips, title: r.v.items.length ? "اقامتگاه‌های پیشنهادی" : "اقامتگاهی با این مشخصات پیدا نشد", items: reasons(r.v.items, { priority: prefs.priority }), next: ["ارزون‌ترها رو بگو", "ویلای استخردار چی؟"] };
    }
    case "product": {
      const thread = msgs.filter((m) => m.role === "user").map((m) => m.text).join(" ");
      const max = plan.budgetMax ?? budget(last.text) ?? budget(thread);
      const wear = wearOf(plan.category ?? plan.query ?? "") ?? wearOf(thread);
      let base = plan.query || clean(last.text);
      let picked: string[] = [];
      if (wear) {
        // Shoes and clothes need the kind, who it is for and the size before any card is worth showing.
        const kind = WEAR[wear].kinds.flatMap((g) => g.options).find((o) => thread.includes(o)) ?? KIND_WORDS.find((w) => thread.includes(w));
        const who = GENDER.find((g) => thread.includes(g) || thread.includes(g.replace("انه", "ونه")));
        const saved = wear === "کفش" ? prefs.shoeSize : prefs.clothSize;
        const size = toLatin(thread).match(/سایز\s*(\d{2})/)?.[1] ?? (saved ? String(saved) : undefined);
        if (!kind || !who) {
          return {
            kind: "form", topic: "product", cta: "پیدا کن", chips: [wear, ...(max ? [`تا ${million(max)}`] : [])],
            title: `برای اینکه ${wear} درست پیدا کنم، این‌ها را بگویید:`,
            fields: [
              ...(!kind ? [{ key: "kind", type: "choice" as const, label: `چه نوع ${wear}ی؟`, groups: WEAR[wear].kinds, other: true }] : []),
              ...(!who ? [{ key: "who", type: "choice" as const, label: "برای", groups: [{ title: "", options: GENDER }], other: false }] : []),
              ...(!size ? [{ key: "size", type: "number" as const, label: "سایز", unit: WEAR[wear].unit, min: WEAR[wear].min, max: WEAR[wear].max }] : []),
              ...(!max ? [{ key: "budget", type: "text" as const, label: "بودجه (اختیاری)، مثلاً ۵ میلیون", optional: true }] : []),
            ],
          };
        }
        base = `${wear} ${kind === wear ? "" : kind} ${who}`.replace(/\s+/g, " ").trim();
        picked = [wear, kind, who, ...(size ? [`سایز ${Number(size).toLocaleString("fa-IR")}`] : []), ...(max ? [`تا ${million(max)}`] : [])];
      }
      const words = plan.brand && !base.includes(plan.brand) ? `${base} ${plan.brand}` : base;
      const [dk, tb] = await Promise.all([settled(digikala(words, max)), settled(torob(words, max))]);
      if (!dk.ok && !tb.ok) return fail(chips);
      const all = [...(dk.ok ? dk.v : []), ...(tb.ok ? tb.v : [])];
      const fit = relevant(all, plan.category ?? nounOf(words), last.text).filter((x) => !max || !x.price || x.price <= max);
      // A named brand is a must: keep only its items when the stores have any.
      const names = plan.brand ? brandNames(plan.brand) : [];
      const branded = names.length ? fit.filter((x) => names.some((n) => x.title.toLowerCase().includes(n))) : fit;
      const other = picked.includes("زنانه") ? /مردانه|بچگانه|پسرانه|دخترانه/ : picked.includes("مردانه") ? /زنانه|بچگانه|پسرانه|دخترانه/ : picked.includes("بچگانه") ? /مردانه|زنانه/ : null;
      // Without a budget, keep one price band: drop items far from the middle of what came back, so a 12M fridge
      // does not sit next to a 54M one (Ava, Dec 17). After a sale in this chat, centre on that sale's price.
      const pool = (branded.length ? branded : fit).filter((x) => (!other || !other.test(x.title)) && !skip?.has(x.title.trim().slice(0, 140)));
      const prices = pool.map((x) => x.price).filter((p): p is number => !!p).sort((a, b) => a - b);
      const sold = Number(toLatin([...msgs].reverse().find((m) => m.role === "assistant" && /\[listing\]|قیمت پیشنهادی/.test(m.text))?.text.match(/(\d[\d,]{5,})/)?.[1]?.replace(/,/g, "") ?? "")) || 0;
      const mid = sold || prices[Math.floor(prices.length / 2)] || 0;
      const band = !max && mid && prices.length >= 4 ? pool.filter((x) => !x.price || (x.price >= mid * 0.65 && x.price <= mid * 1.5)) : pool;
      const items = reasons(band.length >= 3 ? band : pool, { max, priority: prefs.priority }).slice(0, 9);
      const missedBrand = names.length > 0 && branded.length === 0 && items.length > 0;
      return { kind: "results", chips: picked.length ? picked.slice(0, 5) : chips, title: !items.length ? "نتیجه‌ی مرتبطی پیدا نشد" : missedBrand ? `${plan.brand} در این بودجه پیدا نشد؛ نزدیک‌ترین گزینه‌ها` : "قیمت‌ها در فروشگاه‌ها", items, next: ["۳ پیشنهاد دیگه", "ارزون‌ترین کدومه؟", "فروشگاه حضوری نزدیکم داره؟"] };
    }
    default:
      // Money matters (loans, banks, insurance…) are out of reach: say so plainly, never invent account facts,
      // and offer only what is related, not random suggestions (Saeed, Dec 17).
      if (MONEY.test(last.text)) return { kind: "message", chips: [], text: "کارهای مالی مثل وام، بانک، بیمه یا حساب‌ها هنوز از دست جویا برنمی‌آید و جویا به هیچ حساب یا پرونده‌ای از شما دسترسی ندارد. اگر برای خرید قسطی یا یک خرید بزرگ دنبال قیمت هستید، می‌توانم قیمت‌ها را در فروشگاه‌ها مقایسه کنم.", next: ["قیمت یخچال تا ۶۰ میلیون", "گوشی تا ۴۰ میلیون"] };
      if (plan.reply) return { kind: "message", chips, text: plan.reply, next: [] };
      return { kind: "message", chips, text: plan.reply ?? "می‌توانم برایتان کالا و قیمت پیدا کنم، غذا و رستوران، جاهای نزدیک (سینما، داروخانه، فروشگاه)، مسیر، سفر و اقامت، یا فال حافظ بگیرم. چه چیزی لازم دارید؟", next: ["سینماهای نزدیک من", "یخچال تا ۶۰ میلیون", "فال حافظ"] };
  }
}

const FOOD = /برگر|پیتزا|ساندویچ|کباب|سوشی|جوجه|فست ?فود|غذا|چلو|پاستا|سالاد|شاورما|هات ?داگ/;
/** Ads for the same thing second-hand: no buyers, shops, repairs, or new boxed units. */
const usedAd = (title: string) => !/خریدار|خرید\s|فروشگاه|تعمیر|آکبند|اکبند|نو\s|صفر|کارتن|گارانتی/.test(title);
const GENDER = ["زنانه", "مردانه", "بچگانه"];
const WEAR: Record<string, { kinds: { title: string; options: string[] }[]; unit: string; min: number; max: number }> = {
  "کفش": { unit: "", min: 20, max: 48, kinds: [
    { title: "روزمره", options: ["کتانی", "پیاده‌روی", "دویدن", "کوهنوردی"] },
    { title: "مهمانی", options: ["رسمی", "مجلسی", "پاشنه‌بلند", "کالج"] },
    { title: "راحتی", options: ["صندل", "بوت", "دمپایی"] },
  ] },
  "لباس": { unit: "", min: 34, max: 60, kinds: [{ title: "", options: ["مانتو", "کاپشن", "پیراهن", "شلوار", "تی‌شرت", "هودی"] }] },
};
const KIND_WORDS = ["کتونی", "اسپرت", "ورزشی", "پاشنه بلند", "بوت", "مانتو", "کاپشن", "پیراهن", "شلوار"];
const wearOf = (t: string) => (/کفش|کتونی|کتانی|صندل|بوت/.test(t) ? "کفش" : /مانتو|کاپشن|پیراهن|شلوار|تی‌شرت|هودی|لباس(?! ?شویی)/.test(t) ? "لباس" : null);
const million = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("fa-IR")} میلیون` : `${(n / 1e3).toLocaleString("fa-IR")} هزار`);

const BRAND_LATIN: Record<string, string[]> = { "ال‌جی": ["lg", "ال جی", "الجی"], "سامسونگ": ["samsung"], "بوش": ["bosch"], "سیمنس": ["siemens"], "اسنوا": ["snowa"], "پاکشوما": ["pakshoma"], "امرسان": ["emersun"], "دوو": ["daewoo"], "هایسنس": ["hisense"], "بکو": ["beko"], "ایکس‌ویژن": ["x.vision", "xvision", "ایکس ویژن"], "جی‌پلاس": ["gplus", "جی پلاس"], "وستینگهاوس": ["westinghouse"] };
function brandNames(b: string): string[] {
  const k = b.replace(/\s/g, "\u200c");
  return [b, k, b.replace(/\u200c/g, " "), ...(BRAND_LATIN[k] ?? BRAND_LATIN[b] ?? [])].map((x) => x.toLowerCase());
}

/** A ready Divar ad from what the person told us; they post it themselves (the Divar service only reads). */
async function listing(msgs: Msg[]): Promise<Answer> {
  const p = rulePlan(msgs.filter((m) => m.role === "user").length ? [{ role: "user", text: msgs.filter((m) => m.role === "user").map((m) => m.text).join(" · ") }] : msgs);
  const thread = msgs.filter((m) => m.role === "user").map((m) => m.text).join(" ");
  const found = p.category ?? nounOf(thread) ?? "یخچال";
  const cat = /ساید/.test(found) ? "یخچال" : found;
  const brand = p.brand ?? "";
  const age = p.ageYears ?? null;
  const size = toLatin(thread).match(/(\d{2})\s*فوت/)?.[1];
  const sbs = /ساید/.test(thread);
  let price: number | null = null;
  const r = await settled(divar([cat, brand, sbs ? "ساید" : ""].filter(Boolean).join(" ")));
  if (r.ok) {
    const ps = r.v.filter((x) => x.price && usedAd(x.title)).map((x) => x.price!).sort((a, b) => a - b);
    if (ps.length >= 3) price = Math.round((ps[Math.floor(ps.length / 2)] * ((age ?? 0) > 10 ? 0.8 : (age ?? 0) > 5 ? 0.9 : 1)) / 1e6) * 1e6;
  }
  const n = (x: number) => x.toLocaleString("fa-IR");
  const adTitle = [cat, sbs ? "ساید بای ساید" : "", brand, size ? `${n(Number(size))} فوت` : "", "سالم"].filter(Boolean).join(" ");
  const adText = [
    `${cat} ${brand}${size ? ` ${n(Number(size))} فوت` : ""}${age ? `، ${n(age)} سال کارکرد` : ""}، سالم و بی‌مشکل.`,
    "سرمایش و برفک‌زدایی درست کار می‌کند. ظاهر تمیز، بدون ضربه و زنگ‌زدگی.",
    "به دلیل تعویض لوازم فروخته می‌شود. امکان دیدن و تست در محل.",
    price ? `قیمت ${n(price / 1e6)} میلیون تومان، کمی قابل مذاکره.` : "قیمت توافقی.",
  ].join("\n");
  return { kind: "listing", chips: [cat, ...(brand ? [brand] : []), "آگهی دیوار"], title: "متن آگهی آماده است. هر جا لازم است عوضش کنید:", adTitle, adText, price, postUrl: "https://divar.ir/new", next: ["قیمت رو کمتر بذار", "یه یخچال نو هم برام پیدا کن"] };
}

function fail(chips: string[]): Answer {
  return { kind: "message", chips, text: "الان نتوانستم جواب بگیرم. چند لحظه بعد دوباره بپرسید.", next: [] };
}
