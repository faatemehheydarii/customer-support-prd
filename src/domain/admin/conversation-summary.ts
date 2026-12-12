import { TOPICS, type Topic } from "@/contracts/enums";

const topicAliases: Record<string, Topic> = {
  product_info: "product_details",
  recommend: "product_details",
  "مرجوعی": "return_exchange",
  "تعویض": "return_exchange",
};

export function conversationTopic(lastTopic: string | null): Topic | undefined {
  if (!lastTopic) return undefined;
  if (Object.hasOwn(TOPICS, lastTopic)) return lastTopic as Topic;
  if (Object.hasOwn(topicAliases, lastTopic)) return topicAliases[lastTopic];
  return (Object.keys(TOPICS) as Topic[]).find((topic) => TOPICS[topic] === lastTopic) ?? "other";
}

const stockResults: Record<string, string> = {
  in_stock: "موجود",
  out_of_stock: "ناموجود",
  unknown: "نامشخص",
};

export function assistantEventLabel(event: { type: string; payload: unknown }): string | undefined {
  const data = typeof event.payload === "object" && event.payload !== null
    ? event.payload as Record<string, unknown>
    : {};
  switch (event.type) {
    case "EV-03": return "پرسش روشن‌کننده مطرح کرد";
    case "EV-04":
      if (data.kind === "catalog") return "مشخصات محصول را بررسی کرد";
      if (data.kind === "knowledge") return "دانشنامه فروشگاه را بررسی کرد";
      if (data.kind === "sample_order") return "وضعیت سفارش نمونه را بررسی کرد";
      return undefined;
    case "EV-05": {
      const result = typeof data.result === "string" && Object.hasOwn(stockResults, data.result)
        ? stockResults[data.result]
        : undefined;
      return result ? `موجودی را بررسی کرد (${result})` : "موجودی را بررسی کرد";
    }
    case "EV-29": return "محصولات را جست‌وجو کرد";
    case "EV-30": return "محصول پیشنهاد داد";
    case "EV-31": return "گزینهٔ جایگزین پیشنهاد داد";
    case "EV-32": return "مانع خرید را بررسی کرد";
    default: return undefined;
  }
}

const suggestedActions: Record<Topic, string> = {
  stock: "پاسخ موجودی پس از بررسی",
  shipping: "ارسال اطلاعات سیاست",
  payment: "ارسال اطلاعات سیاست",
  return_exchange: "ارسال اطلاعات سیاست",
  order: "پیگیری سفارش",
  product_details: "پاسخ پرسش محصول",
  price: "پاسخ پرسش محصول",
  size: "پاسخ پرسش محصول",
  other: "بررسی درخواست اقدام",
};

export function suggestedReferralAction(topic: Topic | undefined, hasAlternatives: boolean): string {
  if (topic === "stock" && hasAlternatives) return "پیشنهاد جایگزین";
  return suggestedActions[topic ?? "other"];
}
