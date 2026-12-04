// Deterministic understanding (the fake model, and the fallback vocabulary matcher).
import type { Understanding, Vocabulary } from "./types";

const fa = (s: string) => s.replace(/\u200c/g, " ").replace(/\s+/g, " ").replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/ي/g, "ی").replace(/ك/g, "ک");
const word = (text: string, w: string) => new RegExp(`(^|[\\s،,.؟?])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[\\s،,.؟?])`, "i").test(text);

export function understandByRules(raw: string, v: Vocabulary, context?: { clarifyProduct?: string | null }): Understanding {
  const text = fa(raw).trim();
  const product = [...v.products].sort((a, b) => b.length - a.length).find((p) => text.includes(fa(p))) ?? context?.clarifyProduct ?? undefined;
  const color = [...v.colors].sort((a, b) => b.length - a.length).find((c) => text.includes(fa(c)));
  const size = v.sizes.find((s) => word(text, fa(s)));
  const attributes: Record<string, string[]> = {};
  for (const [name, values] of Object.entries(v.attributes)) {
    const hit = values.filter((x) => text.includes(fa(x)));
    if (hit.length) attributes[name] = hit;
  }
  if (/خنک|گرم/.test(text) && !attributes["فصل"]) attributes["فصل"] = [/خنک/.test(text) ? "تابستان" : "زمستان"];

  if (/پشتیبان|اپراتور|انسان|آدم واقعی/.test(text)) return { intent: "human" };
  // Purchase obstacles (US-08-03, VL-17) — before stock/product questions.
  const named = v.products.filter((p) => text.includes(fa(p)));
  if (named.length >= 2 && /یا|بهتر|فرق|تفاوت|مقایسه/.test(text)) return { intent: "rescue", obstacle: "compare", products: named };
  if (/گرون|گران|ارزون|ارزان|بودجه|قیمتش زیاد/.test(text) && !/قیمت .* چند|چنده/.test(text)) return { intent: "rescue", obstacle: "price", product };
  if (/بگیرم یا|کدوم سایز|کدام سایز|سایزم|اندازه‌ام|اندازه ام|چه سایزی/.test(text)) return { intent: "rescue", obstacle: "size", product };
  if (/نمی ?دونم|نمی‌دونم|مطمئن نیستم|مرددم|شک دارم|دودلم/.test(text)) return { intent: "rescue", obstacle: "doubt", product };
  const code = text.match(/\d{3,}/)?.[0];
  if (/پیگیری|رهگیری|وضعیت سفارش|سفارشم کجا|سفارش من/.test(text) || (code && !product && !size)) return { intent: "order", orderCode: code };
  if (product && /جنس|قیمت|چنده|چند است|چقدر|مشخصات/.test(text)) return { intent: "product_info", product };
  if (product && /موجود|دارید|هست|رنگ|سایز/.test(text) || (product && (color || size))) return { intent: "stock", product, color, size };
  if (/پیشنهاد|چی بپوشم|جایگزین|مشابه|مناسب|می‌خوام|میخوام|دنبال/.test(text) || (Object.keys(attributes).length && !product)) return { intent: "recommend", attributes };
  if (product) return { intent: "stock", product, color, size };
  if (/موجودی/.test(text)) return { intent: "stock" };
  const topic = v.topics.find((t) => text.includes(t)) ?? (/مرجوع|تعویض|پس بد/.test(text) ? "مرجوعی" : /ارسال|پست|پیک|تحویل/.test(text) ? "ارسال" : /پرداخت|قسط|درگاه/.test(text) ? "پرداخت" : undefined);
  if (topic) return { intent: "knowledge", topic };
  return { intent: "unknown" };
}
