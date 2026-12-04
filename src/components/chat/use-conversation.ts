"use client";
// Phase-1 mock of the conversation (change add-chat-page). Replaced by the real API in
// add-assistant-pipeline with the same return shape; components do not change.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatView, MessageAction, ProductCard } from "@/contracts/chat";
import { mockCatalog, type MockProduct } from "@/mocks/catalog";
import { faTime, normalizeFa } from "@/lib/format";
import { T } from "./texts";

const STORE = "فروشگاه نمایشی";
const SUPPORT = "سارا احمدی";
const now = () => new Date().toISOString();
const sys = (body: string): ChatMessage => ({ id: crypto.randomUUID(), sender: "system", body, createdAt: now(), delivery: "sent" });
const bot = (body: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({ id: crypto.randomUUID(), sender: "assistant", body, createdAt: now(), delivery: "sent", ...extra });
const confirm: MessageAction = { kind: "confirm", selected: null };

const KNOWLEDGE: [RegExp, string][] = [
  [/هزینه.*ارسال|ارسال.*هزینه|زمان.*ارسال|ارسال/, "ارسال به تهران معمولاً ۱ تا ۳ روز کاری و به شهرهای دیگر ۳ تا ۶ روز کاری پس از تحویل به شرکت حمل طول می‌کشد. هزینه ارسال در مرحله پرداخت و بر اساس شهر مقصد حساب و پیش از پرداخت به شما نشان داده می‌شود."],
  [/مرجوع/, "مرجوعی یا تعویض تا ۷ روز تقویمی پس از تحویل ممکن است، به شرط اینکه کالا استفاده‌نشده، تمیز و با برچسب و بسته‌بندی اصلی باشد."],
  [/پرداخت/, "پرداخت فقط از درگاه آنلاین انجام می‌شود."],
];

function card(p: MockProduct, line: ProductCard["line"], variantLabel?: string): ProductCard {
  return { productId: p.code, name: p.name, variantLabel, price: p.price, imageUrl: null, line };
}

function findProduct(text: string) {
  return mockCatalog.find((p) => text.includes(p.name));
}

function initial(): ChatView {
  return {
    state: "H1",
    storeName: STORE,
    typing: false,
    messages: [bot(T.welcome(STORE), { action: { kind: "starters", options: [...T.starters] } })],
  };
}

export function useConversation() {
  const [view, setView] = useState<ChatView>({ state: "loading", storeName: STORE, typing: false, messages: [] });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const failedOnce = useRef(new Set<string>());
  const clarifyProduct = useRef<string | null>(null);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));

  useEffect(() => {
    later(400, () => setView(initial()));
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const push = (state: ChatView["state"], ...msgs: ChatMessage[]) =>
    setView((v) => ({ ...v, state, typing: false, messages: [...v.messages, ...msgs] }));

  const register = useCallback((fail = false) => {
    setView((v) => ({ ...v, state: "H5", typing: false, messages: [...v.messages, sys(T.registering)] }));
    later(1200, () => {
      if (fail) return push("H10", bot(T.registerFailedAlt("تماس با مسئول جلسه آزمون از طریق تسهیل‌گر"), { action: { kind: "retry_handoff" } }));
      push("H6", bot(T.registered));
      later(5000, () => {
        setView((v) => ({ ...v, supportName: SUPPORT }));
        push("H7", sys(T.supportJoined(SUPPORT)), { id: crypto.randomUUID(), sender: "support", supportName: SUPPORT, body: "سلام، وقت بخیر. پیامتان را دیدم؛ چطور کمکتان کنم؟", createdAt: now(), delivery: "sent" });
      });
    });
  }, []);

  const answer = useCallback((text: string, state: ChatView["state"]) => {
    const n = normalizeFa(text);
    if (state === "H6") return push("H6", bot(T.alreadyRegistered));
    if (state === "H7") {
      return later(1500, () =>
        push("H7", { id: crypto.randomUUID(), sender: "support", supportName: SUPPORT, body: "بررسی کردم و انجام شد.", createdAt: now(), delivery: "sent", action: confirm }),
      );
    }
    setView((v) => ({ ...v, state: "H2", typing: true }));
    later(1100, () => {
      if (/خطا/.test(n)) return push("H9", bot(T.serviceError, { action: { kind: "handoff", label: "گفت‌وگو با پشتیبان" } }));
      if (/ثبت نشود/.test(n)) return register(true);
      if (/سفارش|پیگیری/.test(n) && !/\d/.test(n)) return push("H2", bot("شماره سفارشتان را بنویسید تا وضعیتش را ببینم."));
      if (/1234/.test(n)) return push("H3", bot("سفارش ۱۲۳۴ ارسال شده است. کد رهگیری: TRK-1234.", { demo: true, action: confirm }));
      if (/خنک|تابستان|پیشنهاد/.test(n)) {
        const list = mockCatalog.filter((p) => p.attributes["فصل"]?.includes("تابستان") && p.attributes["دسته"]?.includes("مانتو")).slice(0, 3);
        return push("H3", bot(T.recommendIntro, { cards: list.map((p) => card(p, { kind: "reason", text: `${p.attributes["جنس"]?.join("، ")} · ${p.attributes["فصل"]?.join("، ")}` })), afterCards: T.recommendOutro, action: confirm }));
      }
      const product = findProduct(text) ?? (state === "H4" ? mockCatalog.find((p) => p.name === clarifyProduct.current) : undefined);
      clarifyProduct.current = null;
      if (product) {
        const color = product.variants.map((v) => v.color).find((c) => text.includes(c));
        const size = product.variants.map((v) => v.size).find((s) => new RegExp(`(^|\\s)${s}(\\s|$)`, "i").test(text));
        if (!color || !size) {
          const groups = [
            { label: "رنگ", options: [...new Set(product.variants.map((v) => v.color))] },
            { label: "سایز", options: [...new Set(product.variants.map((v) => v.size))] },
          ];
          clarifyProduct.current = product.name;
          return push("H4", bot(`${product.name} را در چه رنگ و سایزی می‌خواهید؟`, { action: { kind: "clarify", groups, selected: null } }));
        }
        const variant = product.variants.find((v) => v.color === color && v.size === size);
        const label = `${product.name}، ${color}، ${size}`;
        if (!variant || variant.stock === "unknown") {
          push("H2", bot(`الان نمی‌توانم با اطمینان بگویم ${label} موجود است یا نه، چون اطلاعات موجودی آن به‌روز نیست. از همکارانم در پشتیبانی می‌پرسم.`));
          return register();
        }
        const at = `امروز، ساعت ${faTime(new Date())}`;
        if (variant.stock === "in_stock")
          return push("H3", bot(`${label} طبق اطلاعات فروشگاه در ${at} موجود است. این به معنای رزرو نیست و موجودی ممکن است تا زمان خرید تغییر کند.`, { action: confirm }));
        const alts = mockCatalog
          .filter((p) => p.code !== product.code && p.attributes["دسته"]?.[0] === product.attributes["دسته"]?.[0])
          .flatMap((p) => p.variants.filter((v) => v.size === size && v.stock === "in_stock").slice(0, 1).map((v) => ({ p, v })))
          .slice(0, 3);
        return push(
          "H3",
          bot(`${label} طبق اطلاعات فروشگاه در ${at} موجود نیست.${alts.length ? "\n" + T.alternativesIntro(size) : ""}`, {
            cards: alts.map(({ p, v }) => card(p, { kind: "diff", text: p.price < product.price ? "ارزان‌تر" : `جنس: ${p.attributes["جنس"]?.[0]}` }, `${v.color} · ${v.size}`)),
            action: confirm,
          }),
        );
      }
      const k = KNOWLEDGE.find(([re]) => re.test(n));
      if (k) return push("H3", bot(k[1], { action: confirm }));
      push("H2", bot(T.noAnswer));
      register();
    });
  }, [register]);

  const send = useCallback(
    (text: string, id: string = crypto.randomUUID()) => {
      let state: ChatView["state"] = "H1";
      setView((v) => {
        state = v.state;
        const exists = v.messages.some((m) => m.id === id);
        const messages = exists ? v.messages.map((m) => (m.id === id ? { ...m, delivery: "sent" as const } : m)) : [...v.messages, { id, sender: "customer" as const, body: text, createdAt: now(), delivery: "sent" as const }];
        return { ...v, messages };
      });
      // «ارسال نشد» demo: a message containing «شبکه» fails once (CR-03: resend reuses the id).
      if (/شبکه/.test(text) && !failedOnce.current.has(id)) {
        failedOnce.current.add(id);
        return setView((v) => ({ ...v, messages: v.messages.map((m) => (m.id === id ? { ...m, delivery: "failed" as const } : m)) }));
      }
      setTimeout(() => answer(text, state), 0);
    },
    [answer],
  );
  const confirmResolved = useCallback((yes: boolean) => {
    setView((v) => ({
      ...v,
      messages: v.messages.map((m, i) => (i === lastActionIndex(v.messages) && m.action?.kind === "confirm" ? { ...m, action: { ...m.action, selected: yes ? "yes" : "no" } } : m)),
    }));
    if (yes) later(300, () => push("H8", bot(T.afterYes)));
    else later(300, () => push("H3", bot(T.afterNo, { action: { kind: "handoff", label: "ثبت برای پشتیبانی" } })));
  }, []);

  return {
    view,
    send,
    resend: (m: ChatMessage) => send(m.body, m.id),
    requestHuman: () => register(),
    retryHandoff: () => register(),
    confirm: confirmResolved,
    reload: () => setView(initial()),
  };
}

export function lastActionIndex(messages: ChatMessage[]) {
  for (let i = messages.length - 1; i >= 0; i--) if (messages[i].sender !== "customer" && messages[i].sender !== "system") return messages[i].action ? i : -1;
  return -1;
}
