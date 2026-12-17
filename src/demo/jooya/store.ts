"use client";
import { useSyncExternalStore } from "react";
import type { Answer, Prefs } from "@/server/jooya/agent";
import type { Item } from "@/server/jooya/services";
import type { Outgoing } from "./composer";

// What Jooya keeps (Ava, Dec 16): conversations, preferences and the trial sign-in, on this device only
// (localStorage). Nothing here goes to the server except the preferences sent with each question. The person sees
// all of it in «آنچه جویا از من می‌داند» and can change or delete it.

export type Turn = { user: Outgoing; answer?: Answer | "error"; buy?: { item: Item; pool: Item[]; size?: string }; filled?: Record<string, string> };
export type Cat = "shop" | "sell" | "food" | "place" | "travel" | "plan" | "poem" | "chat";
export type Convo = { id: string; title: string; cat: Cat; pinned?: boolean; at: number; turns: Turn[] };
export type Me = { signedIn: boolean; prefs: Prefs; areaIndex: number };
type State = { convos: Convo[]; me: Me };

const KEY = "jooya:v1";
const EMPTY: State = { convos: [], me: { signedIn: false, prefs: {}, areaIndex: 0 } };
let state: State = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const raw = window.localStorage.getItem(KEY); if (raw) state = { ...EMPTY, ...JSON.parse(raw) }; } catch { /* private mode or broken data: start empty */ }
}
function save(next: State) {
  state = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* full or blocked: keep in memory */ }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
const snap = () => { load(); return state; };

export function useJooya() {
  return useSyncExternalStore(subscribe, snap, () => EMPTY);
}

/** The category of a conversation, from its first answer (for the icon in the history). */
export function catOf(turns: Turn[]): Cat {
  const a = turns.find((t) => t.answer && t.answer !== "error")?.answer;
  if (turns.some((t) => t.buy)) return "shop";
  if (!a || a === "error") return "chat";
  if (a.kind === "plan" || (a.kind === "form" && a.topic === "plan")) return "plan";
  if (a.kind === "poem") return "poem";
  if (a.kind === "listing" || (a.kind === "form" && a.topic === "sell")) return "sell";
  if (a.kind === "results") {
    const src = a.items[0]?.source ?? "";
    if (/دیوار/.test(src) || a.chips.includes("دیوار")) return "sell";
    if (/اسنپ/.test(src)) return "food";
    if (/جاباما/.test(src)) return "travel";
    if (/بلد/.test(src)) return "place";
    return "shop";
  }
  return a.kind === "form" ? "shop" : "chat";
}

/** Short title from the first question: its first few words. */
export const titleOf = (text: string) => { const w = text.trim().split(/\s+/); return w.length > 7 ? `${w.slice(0, 7).join(" ")}…` : text.trim() || "گفتگو با عکس"; };

/** A conversation still waiting on the person: an unanswered form or a purchase they started. */
export const isOpen = (c: Convo) => { const l = c.turns[c.turns.length - 1]; return !!l && (!!l.buy || (l.answer !== undefined && l.answer !== "error" && l.answer.kind === "form")); };

export const store = {
  upsert(c: Convo) {
    // Photos are not kept: they are large and private; the text of the turn stays.
    const turns = c.turns.map((t) => ({ ...t, user: { text: t.user.text } }));
    const rest = state.convos.filter((x) => x.id !== c.id);
    save({ ...state, convos: [{ ...c, turns }, ...rest].slice(0, 40) });
  },
  /** The title as it is now (the person may have renamed it while the answer was coming). */
  titleFor(id: string) { return state.convos.find((c) => c.id === id)?.title; },
  rename(id: string, title: string) { save({ ...state, convos: state.convos.map((c) => (c.id === id ? { ...c, title: title.trim() || c.title } : c)) }); },
  pin(id: string) { save({ ...state, convos: state.convos.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)) }); },
  remove(id: string): Convo | undefined { const c = state.convos.find((x) => x.id === id); save({ ...state, convos: state.convos.filter((x) => x.id !== id) }); return c; },
  restore(c: Convo) { save({ ...state, convos: [...state.convos, c].sort((a, b) => b.at - a.at) }); },
  clearHistory() { save({ ...state, convos: [] }); },
  setPrefs(p: Prefs) { save({ ...state, me: { ...state.me, prefs: p } }); },
  setArea(i: number) { save({ ...state, me: { ...state.me, areaIndex: i } }); },
  signIn() { save({ ...state, me: { ...state.me, signedIn: true } }); },
  signOut() { save({ ...state, me: { ...state.me, signedIn: false } }); },
  forgetAll() { save(EMPTY); },
};

/** Groups for the history list: pinned, today, last 7 days, earlier. */
export function groups(convos: Convo[], now = Date.now()) {
  const day = 864e5, start = new Date(now); start.setHours(0, 0, 0, 0);
  const g: { title: string; items: Convo[] }[] = [{ title: "سنجاق‌شده", items: [] }, { title: "امروز", items: [] }, { title: "۷ روز گذشته", items: [] }, { title: "قبل‌تر", items: [] }];
  for (const c of [...convos].sort((a, b) => b.at - a.at)) g[c.pinned ? 0 : c.at >= start.getTime() ? 1 : c.at >= now - 7 * day ? 2 : 3].items.push(c);
  return g.filter((x) => x.items.length);
}
