// Deterministic decision: from understanding + approved data to replies, next state and handoff.
// The model never decides what is true; it may only reword knowledge answers (verify.ts).
import { stockOutcome } from "../rules/stock";
import type { CatalogProduct, KnowledgeItem, SampleOrderItem, Understanding } from "./types";
import type { MessageAction, ProductCard } from "@/contracts/chat";

export type ReferralReason = "customer_request" | "no_valid_answer" | "clarify_failed";
export type Reply = {
  body: string;
  answerType: "knowledge" | "no_answer" | "partial" | "catalog" | "sample_order";
  cards?: ProductCard[];
  afterCards?: string;
  action?: MessageAction;
  demo?: boolean;
  sourceRefs?: { kind: string; id: string; version?: number }[];
  /** Facts the model may reword; absent = template only. */
  composeFrom?: string;
};
export type Decision = {
  replies: Reply[];
  next: { state: "S1" | "S2"; waitType?: "clarify" | "confirm"; clarifyProduct?: string | null };
  handoff?: ReferralReason;
  discrepancies?: { variantId: string; type: "threshold_unset" | "no_source" | "invalid_verified_at" | "stale" }[];
  events: { type: string; payload: Record<string, unknown> }[];
};

export type DecideInput = {
  u: Understanding;
  text: string;
  catalog: CatalogProduct[];
  knowledge: KnowledgeItem[];
  orders: SampleOrderItem[];
  thresholdMinutes: number | null;
  clarifyTurns: number;
  now: Date;
  /** Store switches (DEC-329); off = the assistant does not offer it. */
  capabilities?: { recommend: boolean; alternatives: boolean; rescue?: boolean };
  /** Product talked about last in this conversation (reference for «گرونه»). */
  lastProduct?: string | null;
  fmt: { time: (d: Date) => string; date: (d: Date) => string; price: (n: number) => string; num: (n: number) => string };
};

const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const confirm: MessageAction = { kind: "confirm", selected: null };
const S1 = { state: "S1" as const };
const S2confirm = { state: "S2" as const, waitType: "confirm" as const };
const NO_ANSWER =
  "برای این سؤال اطلاعات تأییدشده‌ای از فروشگاه ندارم و نمی‌خواهم حدسی جواب بدهم. سؤالتان را برای همکارانم در پشتیبانی ثبت می‌کنم.";

export function decide(i: DecideInput): Decision {
  const { u } = i;
  switch (u.intent) {
    case "human":
      return { replies: [], next: S1, handoff: "customer_request", events: [{ type: "EV-08", payload: { via: "text" } }] };
    case "order":
      return order(i);
    case "product_info":
      return productInfo(i);
    case "stock":
      return stock(i);
    case "recommend":
      return i.capabilities?.recommend === false ? noAnswer() : recommend(i);
    case "knowledge":
      return knowledge(i);
    case "rescue":
      return i.capabilities?.rescue === false
        ? { ...noAnswer(), events: [{ type: "EV-32", payload: { obstacle: i.u.obstacle, action: "none_capability_off" } }] }
        : rescue(i);
    default:
      return noAnswer();
  }
}

function noAnswer(): Decision {
  return { replies: [{ body: NO_ANSWER, answerType: "no_answer" }], next: S1, handoff: "no_valid_answer", events: [{ type: "EV-04", payload: { kind: "no_answer" } }] };
}

function order({ u, orders }: DecideInput): Decision {
  if (!u.orderCode) return { replies: [{ body: "شماره سفارشتان را بنویسید تا وضعیتش را ببینم.", answerType: "partial" }], next: S1, events: [{ type: "EV-03", payload: { missing: "orderCode" } }] };
  const o = orders.find((x) => x.orderCode === u.orderCode);
  if (!o) return { replies: [{ body: `سفارشی با شماره ${faDigits(u.orderCode)} در فروشگاه نمایشی پیدا نکردم. شماره را دوباره بررسی کنید یا با پشتیبان صحبت کنید.`, answerType: "partial", action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } }], next: S1, events: [{ type: "EV-04", payload: { kind: "sample_order", found: false } }] };
  const tracking = o.trackingCode ? ` کد رهگیری: ${o.trackingCode}.` : "";
  return {
    replies: [{ body: `وضعیت سفارش ${faDigits(o.orderCode)}: ${o.statusText}.${tracking}`, answerType: "sample_order", action: confirm, sourceRefs: [{ kind: "sample_order", id: o.orderCode }] }],
    next: S2confirm,
    events: [{ type: "EV-04", payload: { kind: "sample_order", found: true } }],
  };
}

function findProduct(i: DecideInput) {
  return i.u.product ? i.catalog.find((p) => p.name === i.u.product) : undefined;
}

function productInfo(i: DecideInput): Decision {
  const p = findProduct(i);
  if (!p) return noAnswer();
  const attrs = Object.entries(p.attributes).map(([k, v]) => `${k}: ${v.join("، ")}`).join(" · ");
  const price = p.price != null ? ` قیمت: ${i.fmt.price(p.price)}.` : "";
  return {
    replies: [{ body: `${p.name} — ${attrs}.${price}`, answerType: "catalog", action: confirm, sourceRefs: [{ kind: "product", id: p.id }] }],
    next: S2confirm,
    events: [{ type: "EV-04", payload: { kind: "catalog", productId: p.id } }],
  };
}

function stock(i: DecideInput): Decision {
  const p = findProduct(i);
  if (!p) {
    return { replies: [{ body: "موجودی کدام محصول را می‌خواهید بدانید؟ نام محصول را بنویسید.", answerType: "partial" }], next: S1, events: [{ type: "EV-03", payload: { missing: "product" } }] };
  }
  const { color, size } = i.u;
  const okColor = color && p.variants.some((v) => v.color === color);
  const okSize = size && p.variants.some((v) => v.size === size);
  if (!okColor || !okSize) {
    if (i.clarifyTurns >= 2) return { replies: [{ body: "نتوانستم گونه موردنظرتان را دقیق پیدا کنم. سؤالتان را برای همکارانم در پشتیبانی ثبت می‌کنم.", answerType: "partial" }], next: S1, handoff: "clarify_failed", events: [] };
    const groups = [
      ...(okColor ? [] : [{ label: "رنگ", options: [...new Set(p.variants.map((v) => v.color))] }]),
      ...(okSize ? [] : [{ label: "سایز", options: [...new Set(p.variants.map((v) => v.size))] }]),
    ];
    const ask = groups.map((g) => g.label).join(" و ");
    return {
      replies: [{ body: `${p.name} را در چه ${ask}ی می‌خواهید؟`, answerType: "partial", action: { kind: "clarify", groups, selected: null } }],
      next: { state: "S2", waitType: "clarify", clarifyProduct: p.name },
      events: [{ type: "EV-03", payload: { turn: i.clarifyTurns + 1 } }],
    };
  }
  const variant = p.variants.find((v) => v.color === color && v.size === size);
  const label = `${p.name}، ${color}، ${size}`;
  if (!variant) {
    return { replies: [{ body: `${label} در فهرست فروشگاه نیست.`, answerType: "catalog", action: confirm }], next: S2confirm, events: [] };
  }
  const out = stockOutcome(variant.record, i.thresholdMinutes, i.now);
  const ev = { type: "EV-05", payload: { variantId: variant.id, result: out.result } };
  if (out.result === "unknown") {
    return {
      replies: [{ body: `الان نمی‌توانم با اطمینان بگویم ${label} موجود است یا نه، چون اطلاعات موجودی آن به‌روز نیست. از همکارانم در پشتیبانی می‌پرسم.`, answerType: "partial" }],
      next: S1,
      handoff: "no_valid_answer",
      discrepancies: [{ variantId: variant.id, type: out.discrepancy }],
      events: [ev],
    };
  }
  if (out.result === "in_stock") {
    return {
      replies: [{ body: `${label} طبق اطلاعات فروشگاه موجود است. این به معنای رزرو نیست و موجودی ممکن است تا زمان خرید تغییر کند.`, answerType: "catalog", action: confirm, sourceRefs: [{ kind: "inventory", id: variant.id }] }],
      next: S2confirm,
      events: [ev],
    };
  }
  const alts = i.capabilities?.alternatives === false ? [] : alternatives(i, p, size!);
  return {
    replies: [{
      body: `${label} طبق اطلاعات فروشگاه موجود نیست.${alts.length ? `\nاین‌ها نزدیک‌ترین گزینه‌های موجود در سایز ${size} هستند:` : ""}`,
      answerType: "catalog",
      cards: alts.length ? alts : undefined,
      action: confirm,
      sourceRefs: [{ kind: "inventory", id: variant.id }],
    }],
    next: S2confirm,
    events: [ev, ...(alts.length ? [{ type: "EV-31", payload: { productId: p.id, count: alts.length } }] : [])],
  };
}

/** Same category, same size, fresh in-stock variant; most shared attributes first; max 3 (DEC-331). */
function alternatives(i: DecideInput, ref: CatalogProduct, size: string): ProductCard[] {
  const cat = ref.attributes["دسته"]?.[0];
  return i.catalog
    .filter((p) => p.id !== ref.id && p.attributes["دسته"]?.[0] === cat)
    .map((p) => {
      const v = p.variants.find((x) => x.size === size && stockOutcome(x.record, i.thresholdMinutes, i.now).result === "in_stock");
      const shared = Object.entries(ref.attributes).reduce((n, [k, vals]) => n + vals.filter((x) => p.attributes[k]?.includes(x)).length, 0);
      return { p, v, shared };
    })
    .filter((x) => x.v)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map(({ p, v }) => {
      const diff = p.price != null && ref.price != null && p.price < ref.price ? "ارزان‌تر" : diffText(ref, p);
      return { productId: p.code, name: p.name, variantLabel: `${v!.color} · ${v!.size}`, price: p.price, imageUrl: sampleImage(p.code), line: { kind: "diff" as const, text: diff } };
    });
}

function diffText(ref: CatalogProduct, p: CatalogProduct) {
  for (const k of ["جنس", "فرم", "قد"]) {
    const a = ref.attributes[k]?.join("، ");
    const b = p.attributes[k]?.join("، ");
    if (b && a !== b) return `${k}: ${b}`;
  }
  return "ویژگی‌های مشابه";
}

function recommend(i: DecideInput): Decision {
  const want = i.u.attributes ?? {};
  const wanted = Object.entries(want).filter(([, v]) => v.length);
  if (!wanted.length) {
    return { replies: [{ body: "دنبال چه محصولی هستید؟ نوع، فصل، جنس یا کاربردش را بگویید تا گزینه‌های موجود را پیشنهاد بدهم؛ مثلاً «مانتو خنک برای تابستان».", answerType: "partial" }], next: S1, events: [{ type: "EV-03", payload: { missing: "need" } }] };
  }
  const scored = i.catalog
    .map((p) => {
      const matched = wanted.flatMap(([k, vals]) => vals.filter((x) => p.attributes[k]?.includes(x)).map((x) => x));
      const required = wanted.filter(([k]) => k === "دسته").every(([k, vals]) => vals.some((x) => p.attributes[k]?.includes(x)));
      const available = p.variants.some((v) => stockOutcome(v.record, i.thresholdMinutes, i.now).result === "in_stock");
      const others = wanted.filter(([k]) => k !== "دسته");
      const otherHit = others.length === 0 || others.some(([k, vals]) => vals.some((x) => p.attributes[k]?.includes(x)));
      return { p, matched, ok: required && available && otherHit && matched.length > 0 };
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 3);
  if (!scored.length) {
    return {
      replies: [{ body: "محصول موجودی که با این خواسته جور باشد در فروشگاه پیدا نکردم. اگر بخواهید، با پشتیبان صحبت کنید.", answerType: "catalog", action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } }],
      next: S1,
      events: [{ type: "EV-33", payload: { attributes: want } }],
    };
  }
  return {
    replies: [{
      body: "این‌ها با خواسته شما جور درمی‌آیند:",
      answerType: "catalog",
      cards: scored.map(({ p, matched }) => ({ productId: p.code, name: p.name, price: p.price, imageUrl: sampleImage(p.code), line: { kind: "reason" as const, text: (matched.length ? matched : Object.values(p.attributes).flat().slice(0, 2)).join(" · ") } })),
      afterCards: "برای موجودی هرکدام، رنگ و سایز را بگویید.",
      action: confirm,
    }],
    next: S2confirm,
    events: [{ type: "EV-30", payload: { products: scored.map((x) => x.p.id) } }],
  };
}

function knowledge(i: DecideInput): Decision {
  const items = i.knowledge.filter((k) => !i.u.topic || k.topic === i.u.topic);
  if (!items.length) return noAnswer();
  // The most relevant entries: words shared with the customer's message; at most two.
  const words = new Set(tokens(i.text));
  const scored = items.map((k) => ({ k, score: tokens(k.body).filter((w) => words.has(w)).length })).sort((a, b) => b.score - a.score);
  if (!i.u.topic && (scored[0]?.score ?? 0) < 2) return noAnswer();
  const pick = scored.filter((x, n) => n === 0 || (n === 1 && x.score > 0 && x.score >= scored[0].score - 1)).map((x) => x.k);
  const body = pick.map((k) => k.body.split("\n").slice(1).join("\n") || k.body).join("\n");
  return {
    replies: [{ body, answerType: "knowledge", action: confirm, sourceRefs: pick.map((k) => ({ kind: "knowledge", id: k.id, version: k.versionNo })), composeFrom: body }],
    next: S2confirm,
    events: [{ type: "EV-04", payload: { kind: "knowledge", sources: pick.map((k) => k.id) } }],
  };
}

/** Sample illustration shipped in public/products (until uploads exist in the store panel). */
const sampleImage = (code: string) => `/products/${code}.svg`;

/** US-08-03 obstacle → action table (fixed rules; no discount or promise ever). */
function rescue(i: DecideInput): Decision {
  const ev = (action: string) => ({ type: "EV-32", payload: { obstacle: i.u.obstacle, action } });
  const ref = i.catalog.find((p) => p.name === (i.u.product ?? i.lastProduct ?? ""));
  switch (i.u.obstacle) {
    case "price": {
      if (!ref || ref.price == null) return { replies: [{ body: "درباره قیمت کدام محصول می‌پرسید؟ نامش را بنویسید تا گزینه‌های ارزان‌تر را ببینم.", answerType: "partial" }], next: S1, events: [ev("ask_product")] };
      const cat = ref.attributes["دسته"]?.[0];
      const cheaper = i.catalog
        .filter((p) => p.id !== ref.id && p.price != null && p.price < ref.price! && p.attributes["دسته"]?.[0] === cat && p.variants.some((v) => stockOutcome(v.record, i.thresholdMinutes, i.now).result === "in_stock"))
        .sort((a, b) => b.price! - a.price!)
        .slice(0, 3);
      if (!cheaper.length) return { replies: [{ body: `گزینه موجودِ ارزان‌تر از ${ref.name} در همین دسته پیدا نکردم. اگر بخواهید، با پشتیبان صحبت کنید.`, answerType: "catalog", action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } }], next: S1, events: [ev("no_alternative")] };
      return {
        replies: [{
          body: "اگر بودجه‌تان کمتر است، این گزینه‌های مشابه موجودند:",
          answerType: "catalog",
          cards: cheaper.map((p) => ({ productId: p.code, name: p.name, price: p.price, imageUrl: sampleImage(p.code), line: { kind: "diff" as const, text: `${i.fmt.price(ref.price! - p.price!)} ارزان‌تر` } })),
          afterCards: "برای موجودی هرکدام، رنگ و سایز را بگویید.",
          action: confirm,
        }],
        next: S2confirm,
        events: [ev("cheaper_alternatives")],
      };
    }
    case "compare": {
      const [a, b] = (i.u.products ?? []).map((n) => i.catalog.find((p) => p.name === n)).filter(Boolean) as CatalogProduct[];
      if (!a || !b) return noAnswer();
      const keys = [...new Set([...Object.keys(a.attributes), ...Object.keys(b.attributes)])].filter((k) => k !== "دسته");
      const lines = keys.flatMap((k) => {
        const x = a.attributes[k]?.join("، ") ?? "ثبت نشده";
        const y = b.attributes[k]?.join("، ") ?? "ثبت نشده";
        return x === y ? [] : [`${k}: ${a.name} ${x} · ${b.name} ${y}`];
      });
      if (a.price != null && b.price != null && a.price !== b.price) lines.push(`قیمت: ${a.name} ${i.fmt.price(a.price)} · ${b.name} ${i.fmt.price(b.price)}`);
      const same = keys.filter((k) => (a.attributes[k]?.join() ?? "") === (b.attributes[k]?.join() ?? "") && a.attributes[k]).map((k) => `${k} (${a.attributes[k].join("، ")})`);
      const body = lines.length ? `تفاوت این دو در اطلاعات فروشگاه:\n${lines.join("\n")}${same.length ? `\nمشترک: ${same.join("، ")}` : ""}` : `در اطلاعات فروشگاه، ${a.name} و ${b.name} ویژگی‌های یکسانی دارند.`;
      return { replies: [{ body, answerType: "catalog", action: confirm, sourceRefs: [{ kind: "product", id: a.id }, { kind: "product", id: b.id }] }], next: S2confirm, events: [ev("compare")] };
    }
    case "size": {
      const guide = i.knowledge.find((k) => /سایز|اندازه/.test(k.topic) || /راهنمای سایز|جدول سایز/.test(k.body));
      const form = ref?.attributes["فرم"]?.join("، ");
      if (!guide) {
        return { ...noAnswer(), events: [ev("handoff_no_size_guide")] };
      }
      const body = `${guide.body.split("\n").slice(1).join("\n") || guide.body}${form ? `\nفرم ${ref!.name}: ${form}.` : ""}`;
      return { replies: [{ body, answerType: "knowledge", action: confirm, sourceRefs: [{ kind: "knowledge", id: guide.id, version: guide.versionNo }] }], next: S2confirm, events: [ev("size_guide")] };
    }
    default:
      return { replies: [{ body: "چه چیزی برایتان مهم‌تر است: قیمت، جنس، یا زمان رسیدن؟", answerType: "partial" }], next: S1, events: [ev("ask_concern")] };
  }
}

function tokens(s: string) {
  return s.replace(/[؟?.،,:!]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
}
const STOP = new Set(["است", "دارید", "برای", "چند", "چقدر", "چیست", "می‌شود", "هست", "این", "آن", "با", "از", "که", "را"]);

