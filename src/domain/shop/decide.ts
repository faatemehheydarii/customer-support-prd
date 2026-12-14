// v3 decision: understanding + session needs + data → replies (PRD-04-EP08..EP11).
// Deterministic. The model may only reword knowledge/guide answers (checked by verify.ts).
import { applyFeedback, bestOffer, compareTable, fitLine, keySpecs, rank, reasonLine, usableOffers, type Ranked } from "./rank";
import { mergeNeeds } from "./understand";
import { budgetOptions, planBundle } from "./bundle";
import type { CategoryInfo, Needs, ShopProduct, ShopStore, ShopUnderstanding } from "./types";
import type { MessageAction, ShopBlock, ShopCard } from "@/contracts/chat";

export type ShopReply = {
  body: string;
  answerType: "knowledge" | "no_answer" | "partial" | "catalog";
  shop?: ShopBlock;
  action?: MessageAction;
  composeFrom?: string;
  afterCards?: string;
};

export type ShopDecision = {
  replies: ShopReply[];
  needs: Needs;
  round?: string[];
  confirm: boolean;
  handoff?: "customer_request" | "no_valid_answer";
  events: { type: string; payload: Record<string, unknown> }[];
};

export type ShopInput = {
  u: ShopUnderstanding;
  text: string;
  needs: Needs;
  products: ShopProduct[];
  categories: CategoryInfo[];
  stores: ShopStore[];
  knowledge: { topic: string; body: string }[];
  /** Product ids of the last round, and of every round in this conversation. */
  lastRound: string[];
  shown: string[];
  /** Widget: the host store; app: null. */
  hostStore: ShopStore | null;
  now: Date;
  fmt: { price: (n: number) => string; num: (n: number) => string };
};

const PAGE = 3; // SRC-07 §4.3
const HANDOFF: MessageAction = { kind: "handoff", label: "گفت‌وگو با پشتیبان" };
const NO_ANSWER = "برای این سؤال اطلاعات تأییدشده‌ای ندارم و نمی‌خواهم حدسی جواب بدهم. اگر بخواهید، سؤالتان را برای همکارانم در پشتیبانی ثبت می‌کنم.";
const SAFETY = "برای ایمنی، همین الان دستگاه را از برق جدا کنید و تا بررسی کارشناس از آن استفاده نکنید. اگر بوی گاز می‌آید، شیر گاز را ببندید و پنجره‌ها را باز کنید.";

export function card(r: Ranked, n: Needs, i: ShopInput, seen: Set<string>): ShopCard {
  const p = r.product;
  const cat = i.categories.find((c) => c.key === p.category);
  const offers = usableOffers(p)
    .map((o) => ({
      storeName: o.storeName, storeSlug: o.storeSlug, price: o.price, availability: o.availability, url: o.url,
      warranty: o.warranty, shipping: o.shipping, delivery: o.delivery, updatedAt: o.updatedAt?.toISOString() ?? null,
      thresholdMinutes: o.thresholdMinutes, sourceFailed: o.sourceFailed, conflicting: o.conflicting,
    }))
    .sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  const best = bestOffer(p, i.now);
  return {
    productId: p.id, slug: p.slug, name: p.name, brand: p.brand, model: p.model, imageUrl: p.imageUrl,
    specs: keySpecs(p, cat), reason: reasonLine(r, n, cat, i.fmt.price),
    bestStore: best?.storeSlug ?? null, offers, seenBefore: seen.has(p.id) || undefined,
    fits: needFits(n, r), dims: { w: p.widthCm, h: p.heightCm, d: p.depthCm },
  };
}

/** Every product shown passed the hard needs; name them so the card can say «جور با خواسته شما». */
function needFits(n: Needs, r: Ranked): string[] {
  const out: string[] = [];
  if (n.budgetMax) out.push(`تا ${(Math.round(n.budgetMax / 100_000) / 10).toLocaleString("fa-IR")} میلیون`);
  if (n.maxWidth) out.push(`عرض تا ${n.maxWidth.toLocaleString("fa-IR")} سانت`);
  for (const f of n.features ?? []) out.push(f);
  if (n.brandIn?.length) out.push(n.brandIn.join(" یا "));
  return [...out, ...r.matched].slice(0, 4);
}

function recommend(i: ShopInput, needs: Needs, opts: { exclude?: Set<string>; lead?: string; events: ShopDecision["events"] }): ShopDecision {
  const ranked = rank(i.products, needs, i.now);
  const cat = i.categories.find((c) => c.key === needs.category);
  const pool = opts.exclude ? ranked.filter((r) => !opts.exclude!.has(r.product.id)) : ranked;
  opts.events.push({ type: "EV-29", payload: { category: needs.category ?? null, criteria: Object.keys(needs), results: ranked.length } });

  if (!ranked.length) {
    opts.events.push({ type: "EV-33", payload: { category: needs.category ?? null, criteria: needs } });
    return { replies: [{ body: noResult(i, needs, cat), answerType: "no_answer" }], needs, confirm: false, events: opts.events };
  }
  if (!pool.length) {
    return { replies: [{ body: "گزینه دیگری با این معیارها نیست. اگر بودجه یا یکی از معیارها را تغییر بدهید، دوباره می‌گردم.", answerType: "partial" }], needs, confirm: false, events: opts.events };
  }
  // Ask the budget only when it would narrow more than three choices (US-08-01).
  if (!opts.exclude && !needs.budgetMax && !needs.budgetMin && !needs.budgetSkipped && ranked.length > PAGE && !needs.qualityFirst && !opts.lead) {
    const prices = ranked.map((r) => r.best?.price).filter((x): x is number => !!x).sort((a, b) => a - b);
    if (prices.length >= 3) {
      const round = (x: number) => (x >= 10_000_000 ? Math.round(x / 5_000_000) * 5_000_000 : Math.round(x / 500_000) * 500_000);
      const a = round(prices[Math.floor(prices.length / 3)]);
      const b = round(prices[Math.floor((2 * prices.length) / 3)]);
      const mil = (x: number) => `${i.fmt.num(Math.round(x / 100_000) / 10)} میلیون تومان`;
      const options = a < b ? [`تا ${mil(a)}`, `بین ${mil(a).replace(" تومان", "")} تا ${mil(b)}`, `بیشتر از ${mil(b)}`, "فرقی نمی‌کند"] : [`تا ${mil(b)}`, "فرقی نمی‌کند"];
      return {
        replies: [{ body: `برای ${cat?.label ?? "این وسیله"} ${i.fmt.num(ranked.length)} گزینه پیدا کردم. بودجه‌تان حدوداً چقدر است؟`, answerType: "partial", action: { kind: "starters", options } }],
        needs, confirm: false, events: opts.events,
      };
    }
  }
  // Ask the width of the space for large appliances, once, when it would narrow the choice (SRC-07 §4.1; Saeed, Dec 14).
  if (!opts.exclude && !opts.lead && cat?.size === "large" && !needs.maxWidth && !needs.widthSkipped && ranked.length > PAGE && ranked.some((r) => r.product.widthCm)) {
    return {
      replies: [{ body: `جایی که برای ${cat.label} در نظر دارید چقدر عرض دارد؟`, answerType: "partial", action: { kind: "starters", options: ["تا ۶۰ سانت", "تا ۷۰ سانت", "تا ۹۰ سانت", "عرض مهم نیست"] } }],
      needs, confirm: false, events: opts.events,
    };
  }
  const page = pool.slice(0, PAGE);
  const seen = new Set(i.shown);
  const cards = page.map((r) => card(r, needs, i, seen));
  const more = pool.length > PAGE;
  opts.events.push({ type: "EV-30", payload: { productIds: page.map((r) => r.product.id), more } });
  const body = opts.lead ?? (page.length === 1 ? "این گزینه با خواسته شما جور درمی‌آید:" : "این‌ها با خواسته شما جور درمی‌آیند:");
  return {
    replies: [{ body, answerType: "catalog", shop: { kind: "products", cards, more, feedback: true }, afterCards: more ? undefined : "گزینه دیگری با همین معیارها نیست." }],
    needs, round: page.map((r) => r.product.id), confirm: false, events: opts.events,
  };
}

/** Name the criterion that made the result empty (SRC-07 §8.6). */
function noResult(i: ShopInput, n: Needs, cat: CategoryInfo | undefined): string {
  // Prices too old to compare with a budget: say so instead of "not found" (UX-01; US-09-02).
  if (n.budgetMax !== undefined || n.budgetMin !== undefined) {
    const anyPrice = rank(i.products, { ...n, budgetMax: undefined, budgetMin: undefined }, i.now);
    if (anyPrice.length && anyPrice.every((r) => !r.best)) {
      return `قیمت ${cat?.label ?? "این محصولات"} ${i.hostStore ? `در ${i.hostStore.name}` : "در فروشگاه‌های همکار"} الان به‌روز نیست، برای همین نمی‌توانم بگویم کدام در بودجه شماست. کمی بعد دوباره بپرسید، یا بنویسید «بودجه مهم نیست» تا گزینه‌ها را بدون قیمت ببینید.`;
    }
  }
  const tries: [keyof Needs, string][] = [["budgetMax", "بودجه"], ["maxWidth", "عرض"], ["brandIn", "برند"], ["features", "ویژگی خواسته‌شده"], ["style", "سبک"], ["budgetMin", "حداقل قیمت"]];
  for (const [k, label] of tries) {
    if (n[k] === undefined) continue;
    const loosened = { ...n, [k]: undefined };
    if (rank(i.products, loosened, i.now).length) return `${i.hostStore ? `در ${i.hostStore.name}` : "در فروشگاه‌های همکار"} ${cat?.label ?? "محصولی"} با این ${label} پیدا نکردم. اگر ${label} را تغییر بدهید، دوباره می‌گردم.`;
  }
  return i.hostStore ? `این فروشگاه ${cat?.label ?? "محصولی"} با این ویژگی‌ها ندارد.` : `${cat?.label ?? "محصولی"} با این ویژگی‌ها در فروشگاه‌های همکار پیدا نکردم.`;
}

function productsFrom(i: ShopInput, ids: string[]) {
  return ids.map((id) => i.products.find((p) => p.id === id || p.slug === id)).filter((p): p is ShopProduct => !!p);
}

export function decideShop(i: ShopInput): ShopDecision {
  const { u } = i;
  const events: ShopDecision["events"] = [];
  const keep = i.needs;

  if (u.intent === "human") return { replies: [], needs: keep, confirm: false, handoff: "customer_request", events: [{ type: "EV-08", payload: { via: "text" } }] };

  if (u.safety) {
    // Name a product only if it is the one the customer means: never a different category from the last round.
    const guess = productsFrom(i, u.productRefs ?? i.lastRound.slice(0, 1))[0];
    const p = guess && (!u.needs.category || guess.category === u.needs.category) ? guess : undefined;
    const what = !p && u.needs.category ? i.categories.find((c) => c.key === u.needs.category)?.label : undefined;
    return {
      replies: [{ body: `${SAFETY}\nبرای اینکه کارشناس پشتیبانی ${p ? `درباره «${p.name}» ` : what ? `درباره ${what} ` : ""}در همین گفت‌وگو پیگیری کند، «ثبت برای پشتیبانی» را بزنید.`, answerType: "partial", action: { kind: "handoff", label: "ثبت برای پشتیبانی" } }],
      needs: keep, confirm: false, events: [{ type: "EV-04", payload: { type: "safety" } }],
    };
  }

  switch (u.intent) {
    case "order": {
      const k = i.knowledge.find((x) => x.topic === "پیگیری سفارش");
      const contact = i.hostStore ? `\nپشتیبانی ${i.hostStore.name}: ${i.hostStore.supportHours}` : "";
      return { replies: [{ body: (k?.body ?? NO_ANSWER) + contact, answerType: "knowledge", action: HANDOFF }], needs: keep, confirm: false, events };
    }
    case "more": {
      if (!keep.category) return askCategory(i, keep, events);
      return recommend(i, keep, { exclude: new Set(i.shown), events });
    }
    case "feedback": {
      if (!keep.category || !u.feedback) return askCategory(i, keep, events);
      const last = rank(productsFrom(i, i.lastRound), {}, i.now);
      const next = applyFeedback(keep, u.feedback, last);
      events.push({ type: "EV-31", payload: { feedback: u.feedback } });
      const lead = { cheaper: "گزینه‌های ارزان‌تر:", better: "گزینه‌های باکیفیت‌تر:", other_brand: "از برندهای دیگر:", other_design: "با طراحی متفاوت:" }[u.feedback];
      if (!rank(i.products, next, i.now).length) {
        const none = { cheaper: "ارزان‌تر از این‌ها", better: "باکیفیت‌تر از این‌ها", other_brand: "از برند دیگری", other_design: "با طراحی متفاوت" }[u.feedback];
        return { replies: [{ body: `گزینه ${none} با بقیه معیارهای شما پیدا نکردم. اگر یکی از معیارها را تغییر بدهید، دوباره می‌گردم.`, answerType: "partial" }], needs: keep, confirm: false, events };
      }
      return recommend(i, next, { lead, events });
    }
    case "compare": {
      const picked = productsFrom(i, u.productRefs?.length ? u.productRefs : i.lastRound).slice(0, 3);
      if (picked.length < 2) {
        return { replies: [{ body: "کدام دو یا سه محصول را مقایسه کنم؟ روی کارت‌ها «مقایسه» را بزنید یا نام مدل‌ها را بنویسید.", answerType: "partial" }], needs: keep, confirm: false, events };
      }
      return compare(i, picked, events);
    }
    case "support":
      return support(i, events);
    case "store_info":
      return storeInfo(i, events);
    case "knowledge": {
      const k = i.knowledge.find((x) => x.topic === u.topic);
      if (!k) break;
      return { replies: [{ body: k.body, answerType: "knowledge", composeFrom: k.body }], needs: keep, confirm: true, events };
    }
    case "bundle":
      return bundleReply(i, { cats: u.bundle!.cats, budget: u.needs.budgetMax ?? keep.bundle?.budget, budgetSkipped: u.needs.budgetSkipped }, events);
    case "shop": {
      if (u.restart) return { ...askCategory(i, {}, events), replies: [{ body: "باشه، از اول شروع کنیم. چه وسیله‌ای لازم دارید؟", answerType: "partial", action: { kind: "starters", options: i.categories.filter((c) => i.products.some((p) => p.category === c.key)).map((c) => c.label) } }] };
      // An answer to the package's budget question, or a new budget for the package.
      if (keep.bundle && !u.needs.category && (u.needs.budgetMax || u.needs.budgetSkipped)) {
        return bundleReply(i, { ...keep.bundle, budget: u.needs.budgetMax, budgetSkipped: u.needs.budgetSkipped }, events);
      }
      const needs = mergeNeeds(keep, u.needs);
      if (!needs.category) return askCategory(i, needs, events);
      return recommend(i, needs, { events });
    }
  }
  if (/^(سلام|درود|ممنون|مرسی|متشکرم|خسته نباشید)/.test(i.text.trim())) {
    // A greeting gets a greeting, thanks get «خواهش می‌کنم» (UX-08).
    const thanks = /^(ممنون|مرسی|متشکرم)/.test(i.text.trim());
    const body = `${thanks ? "خواهش می‌کنم!" : "سلام!"} بگویید دنبال چه وسیله‌ای هستید یا درباره کدام دستگاه سؤال دارید.`;
    return { replies: [{ body, answerType: "partial" }], needs: keep, confirm: false, events };
  }
  return { replies: [{ body: NO_ANSWER, answerType: "no_answer", action: HANDOFF }], needs: keep, confirm: false, events: [{ type: "EV-04", payload: { type: "no_answer" } }] };
}

/** Package: ask the total budget once, then show the plan (Ava, Dec 14). */
export function bundleReply(i: ShopInput, b: NonNullable<Needs["bundle"]>, events: ShopDecision["events"]): ShopDecision {
  const label = (k: string) => i.categories.find((c) => c.key === k)?.label ?? k;
  const needs: Needs = { bundle: b };
  if (!b.cats.length) return { replies: [{ body: "پکیج خالی شد. بگویید چه وسایلی لازم دارید تا دوباره بچینم.", answerType: "partial" }], needs: {}, confirm: false, events };
  if (!b.budget && !b.budgetSkipped) {
    const mil = (x: number) => `تا ${i.fmt.num(Math.round(x / 1_000_000))} میلیون`;
    return {
      replies: [{ body: `برای پکیج «${b.cats.map(label).join("، ")}» بودجه کل‌تان چقدر است؟`, answerType: "partial", action: { kind: "starters", options: [...budgetOptions(i.products, b.cats, i.now).map(mil), "بودجه مهم نیست"] } }],
      needs, confirm: false, events,
    };
  }
  const plan = planBundle(i.products, b, i.now);
  events.push({ type: "EV-29", payload: { category: "bundle", criteria: b.cats, results: plan.items.length } });
  const seen = new Set(i.shown);
  const items = plan.items.map((x) => ({
    category: x.category, label: label(x.category), canCheaper: x.canCheaper, canBetter: x.canBetter,
    card: card({ product: x.product, best: x.offer, score: 0, matched: [] }, {}, i, seen),
  }));
  const body = plan.short
    ? `ارزان‌ترین ترکیب ${i.fmt.price(plan.total)} می‌شود؛ یعنی ${i.fmt.price(plan.short)} بیشتر از بودجه شما. می‌توانید یکی از وسایل را حذف کنید یا بودجه را بیشتر کنید.`
    : "این پکیج را از فروشگاه‌های همکار چیدم. هر وسیله را می‌توانید ارزان‌تر یا بهتر کنید، یا از پکیج بردارید.";
  const missing = plan.missing.length ? `برای ${plan.missing.map(label).join("، ")} الان قیمت به‌روزی ندارم و در پکیج نیامد.` : undefined;
  return {
    replies: [{ body, answerType: "catalog", shop: { kind: "bundle", budget: b.budget ?? null, total: plan.total, items }, afterCards: missing }],
    needs, round: plan.items.map((x) => x.product.id), confirm: false, events,
  };
}

function askCategory(i: ShopInput, needs: Needs, events: ShopDecision["events"]): ShopDecision {
  const available = i.categories.filter((c) => i.products.some((p) => p.category === c.key));
  return {
    replies: [{ body: "چه وسیله‌ای مد نظرتان است؟", answerType: "partial", action: { kind: "starters", options: available.map((c) => c.label) } }],
    needs, confirm: false, events,
  };
}

export function compare(i: ShopInput, picked: ShopProduct[], events: ShopDecision["events"]): ShopDecision {
  const cat = i.categories.find((c) => c.key === picked[0].category);
  const rows = compareTable(picked, picked.every((p) => p.category === picked[0].category) ? cat : undefined, i.now, i.fmt.price);
  events.push({ type: "EV-32", payload: { productIds: picked.map((p) => p.id) } });
  return {
    replies: [{
      body: "مقایسه این محصولات:",
      answerType: "catalog",
      shop: { kind: "compare", columns: picked.map((p) => ({ productId: p.id, name: p.name, imageUrl: p.imageUrl })), rows, fits: picked.map((p) => fitLine(p, picked, i.now)) },
    }],
    needs: i.needs, confirm: false, events,
  };
}

function support(i: ShopInput, events: ShopDecision["events"]): ShopDecision {
  const { u } = i;
  const refs = productsFrom(i, u.productRefs ?? []);
  // A brand alone narrows the question (UX-07): one product of that brand → answer it; several → list only those.
  const brand = u.needs.brandIn?.[0];
  const ofBrand = brand ? (() => {
    const shown = productsFrom(i, [...new Set(i.shown)]).filter((x) => x.brand === brand);
    return shown.length ? shown : i.products.filter((x) => x.brand === brand && (!u.needs.category || x.category === u.needs.category));
  })() : [];
  const p = refs[0] ?? (ofBrand.length === 1 ? ofBrand[0] : undefined) ?? (i.lastRound.length === 1 && !brand ? productsFrom(i, i.lastRound)[0] : undefined);
  if (!p) {
    const recent = ofBrand.length ? ofBrand.slice(0, 4) : productsFrom(i, [...new Set(i.shown)].slice(-4));
    return {
      replies: [{ body: "درباره کدام دستگاه می‌پرسید؟ نام یا مدلش را بنویسید.", answerType: "partial", action: recent.length ? { kind: "starters", options: recent.map((x) => `${x.brand} ${x.model}`) } : undefined }],
      needs: i.needs, confirm: false, events,
    };
  }
  if (u.topic === "گارانتی") {
    const lines = [p.warranty ? `گارانتی سازنده: ${p.warranty}` : null, ...usableOffers(p).filter((o) => o.warranty).map((o) => `${o.storeName}: ${o.warranty}`)].filter(Boolean);
    if (!lines.length) return { replies: [{ body: `اطلاعات گارانتی «${p.name}» ثبت نشده است.`, answerType: "no_answer", action: HANDOFF }], needs: i.needs, confirm: false, events };
    const body = `گارانتی «${p.name}»:\n${lines.join("\n")}`;
    return { replies: [{ body, answerType: "knowledge" }], needs: i.needs, confirm: true, events };
  }
  const words = i.text.replace(/[؟?.,،]/g, " ").split(/\s+/).filter((w) => w.length > 2);
  const guide = p.guides
    .map((g) => ({ g, hits: words.filter((w) => g.title.includes(w) || g.body.includes(w)).length }))
    .sort((a, b) => b.hits - a.hits)[0];
  if (!guide || guide.hits === 0) {
    return { replies: [{ body: `برای این سؤال درباره «${p.name}» راهنمای تأییدشده‌ای ندارم. اگر بخواهید، سؤالتان را برای کارشناس پشتیبانی ثبت می‌کنم.`, answerType: "no_answer", action: HANDOFF }], needs: i.needs, confirm: false, events };
  }
  const facts = `${guide.g.title} (${p.name}):\n${guide.g.body}`;
  return { replies: [{ body: facts, answerType: "knowledge", composeFrom: facts }], needs: i.needs, confirm: true, events };
}

function storeInfo(i: ShopInput, events: ShopDecision["events"]): ShopDecision {
  const { u } = i;
  const s = i.stores.find((x) => x.slug === u.storeRef) ?? i.hostStore
    ?? (i.lastRound.length ? i.stores.find((x) => x.slug === bestOffer(productsFrom(i, i.lastRound)[0], i.now)?.storeSlug) : undefined);
  if (!s) {
    return { replies: [{ body: "اطلاعات کدام فروشگاه را می‌خواهید؟", answerType: "partial", action: { kind: "starters", options: i.stores.map((x) => x.name) } }], needs: i.needs, confirm: false, events };
  }
  if (u.branch) {
    if (!s.branches.length) return { replies: [{ body: `آدرس شعبه حضوری ${s.name} ثبت نشده است.`, answerType: "no_answer" }], needs: i.needs, confirm: true, events };
    const body = `شعبه‌های حضوری ${s.name}:\n${s.branches.map((b) => `${b.name} — ${b.address} (${b.hours})`).join("\n")}\nموجودی شعبه را باید از خود فروشگاه بپرسید.`;
    return { replies: [{ body, answerType: "knowledge", shop: { kind: "store", slug: s.slug, name: s.name, branches: s.branches } }], needs: i.needs, confirm: true, events };
  }
  const key = /مرجوع|بازگشت|پس بد/.test(i.text) ? "returns" : /پرداخت|قسط/.test(i.text) ? "payment" : /ارسال|تحویل|پست/.test(i.text) ? "shipping" : null;
  const label = { shipping: "ارسال", returns: "مرجوعی", payment: "پرداخت" } as const;
  const lines = (key ? [key] : (["shipping", "returns", "payment"] as const)).map((k) => (s.policies[k] ? `${label[k as keyof typeof label]}: ${s.policies[k]}` : null)).filter(Boolean);
  const body = `${s.name} (${s.city}) — ساعت پاسخ‌گویی: ${s.supportHours}\n${lines.join("\n")}`;
  return { replies: [{ body, answerType: "knowledge", composeFrom: body }], needs: i.needs, confirm: true, events };
}
