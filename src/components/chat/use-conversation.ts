"use client";
// Chat page data: the server decides everything (add-assistant-pipeline); this hook only sends and
// shows. Live updates by polling every 2 s (architecture §6.5 fallback). Same return shape as the mock.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatView } from "@/contracts/chat";

const STORE = "فروشگاه نمایشی";
const POLL_MS = 2000;

export function useConversation() {
  const [view, setView] = useState<ChatView>({ state: "loading", storeName: STORE, typing: false, messages: [] });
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
      const r = await fetch("/api/chat", { cache: "no-store" });
      if (!r.ok) throw new Error();
      if (busy.current === 0) apply(await r.json());
    } catch {
      setView((v) => (v.state === "loading" ? { ...v, state: "load_error" } : v));
    }
  }, [apply]);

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
        typing: url.endsWith("/messages"),
        state: url.endsWith("/handoff") ? "H5" : v.state,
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

  const send = useCallback(
    (text: string, id: string = crypto.randomUUID()) =>
      post("/api/chat/messages", { id, body: text }, { id, sender: "customer", body: text, createdAt: new Date().toISOString(), delivery: "sending" }),
    [post],
  );

  return {
    view,
    send,
    resend: (m: ChatMessage) => send(m.body, m.id),
    requestHuman: () => post("/api/chat/handoff"),
    retryHandoff: () => post("/api/chat/handoff"),
    confirm: (yes: boolean) => post("/api/chat/confirm", { yes }),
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
