"use client";
// Chat page data: the server decides everything (add-assistant-pipeline); this hook only sends and
// shows. Live updates by polling every 2 s (architecture §6.5 fallback). Same return shape as the mock.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatView, ShopAction } from "@/contracts/chat";
import { T } from "./texts";

const POLL_MS = 2000;

/** `widget` = the host store's public widget key (EP-11); absent = the standalone app. */
export function useConversation(widget?: string) {
  const q = widget ? `?widget=${encodeURIComponent(widget)}` : "";
  const [view, setView] = useState<ChatView>({ state: "loading", storeName: T.productName, typing: false, messages: [], channel: widget ? "widget" : "app", needs: [] });
  const busy = useRef(0);
  const pending = useRef<ChatMessage[]>([]);

  const apply = useCallback((v: ChatView) => {
    // Keep messages the server has not stored yet (still sending, or failed) at the end.
    const ids = new Set(v.messages.map((m) => m.id));
    pending.current = pending.current.filter((m) => !ids.has(m.id));
    setView((prev) => ({ ...v, typing: busy.current > 0, storeName: v.storeName || prev.storeName, messages: [...v.messages, ...pending.current] }));
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/chat${q}`, { cache: "no-store" });
      if (!r.ok) throw new Error();
      if (busy.current === 0) apply(await r.json());
    } catch {
      setView((v) => (v.state === "loading" ? { ...v, state: "load_error" } : v));
    }
  }, [apply, q]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load]);

  const post = useCallback(
    async (url: string, body?: unknown, optimistic?: ChatMessage) => {
      busy.current++;
      if (optimistic) pending.current = [...pending.current.filter((m) => m.id !== optimistic.id), optimistic];
      setView((v) => ({
        ...v,
        typing: url.endsWith("/messages") || url.endsWith("/action"),
        state: url.includes("/handoff") ? "H5" : v.state,
        messages: optimistic ? [...v.messages.filter((m) => m.id !== optimistic.id), optimistic] : v.messages,
      }));
      try {
        const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
        if (!r.ok) throw new Error();
        busy.current--;
        apply(await r.json());
      } catch {
        busy.current--;
        if (optimistic) {
          const failed = { ...optimistic, delivery: "failed" as const };
          pending.current = pending.current.map((m) => (m.id === failed.id ? failed : m));
          setView((v) => ({ ...v, typing: false, messages: v.messages.map((m) => (m.id === failed.id ? failed : m)) }));
        } else load();
      }
    },
    [apply, load],
  );

  const sendImage = useCallback(
    async (file: File) => {
      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      const optimistic: ChatMessage = { id, sender: "customer", body: "تصویر", createdAt: new Date().toISOString(), delivery: "sending", imageId: `local:${url}` };
      busy.current++;
      pending.current = [...pending.current, optimistic];
      setView((v) => ({ ...v, typing: true, messages: [...v.messages, optimistic] }));
      const form = new FormData();
      form.set("file", file);
      if (widget) form.set("widget", widget);
      try {
        const r = await fetch("/api/chat/image", { method: "POST", body: form });
        busy.current--;
        pending.current = pending.current.filter((m) => m.id !== id);
        if (r.status === 400) {
          const { error } = await r.json().catch(() => ({ error: "" }));
          setView((v) => ({ ...v, typing: false, messages: [...v.messages.filter((m) => m.id !== id), { id: crypto.randomUUID(), sender: "assistant", body: error || "این تصویر قابل استفاده نیست. می‌توانید بدون تصویر ادامه دهید.", createdAt: new Date().toISOString(), delivery: "sent" }] }));
          return;
        }
        if (!r.ok) throw new Error();
        apply(await r.json());
      } catch {
        busy.current--;
        pending.current = pending.current.filter((m) => m.id !== id);
        load();
      }
    },
    [apply, load, widget],
  );

  const send = useCallback(
    (text: string, id: string = crypto.randomUUID()) =>
      post("/api/chat/messages", { id, body: text, widget }, { id, sender: "customer", body: text, createdAt: new Date().toISOString(), delivery: "sending" }),
    [post, widget],
  );

  return {
    view,
    send,
    resend: (m: ChatMessage) => send(m.body, m.id),
    requestHuman: () => post(`/api/chat/handoff${q}`),
    retryHandoff: () => post(`/api/chat/handoff${q}`),
    confirm: (yes: boolean) => post("/api/chat/confirm", { yes, widget }),
    action: (a: ShopAction) => post("/api/chat/action", { ...a, widget }),
    /** Store-link clicks are only logged (FR-25); no view change. */
    track: (productId: string, store: string) =>
      void fetch("/api/chat/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "click", productId, store, widget }), keepalive: true }),
    sendImage,
    reload: () => {
      setView((v) => ({ ...v, state: "loading" }));
      load();
    },
  };
}

export function lastActionIndex(messages: ChatMessage[]) {
  for (let i = messages.length - 1; i >= 0; i--) if (messages[i].sender !== "customer" && messages[i].sender !== "system") return messages[i].action ? i : -1;
  return -1;
}
