"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Scenario, ToApp, ToPresenter } from "./types";

/** Plays a scenario: timers per step, pause, next/prev, restart. Used by the presenter and by standalone demo pages. */
export function usePlayer(scenarios: Scenario[], initial?: { id?: string; step?: number; playing?: boolean }) {
  const [id, setId] = useState(initial?.id && scenarios.some((s) => s.id === initial.id) ? initial.id : scenarios[0].id);
  const [step, setStep] = useState(initial?.step ?? 0);
  const [playing, setPlaying] = useState(initial?.playing ?? true);
  const scenario = useMemo(() => scenarios.find((s) => s.id === id) ?? scenarios[0], [scenarios, id]);
  const last = scenario.steps.length - 1;

  useEffect(() => {
    if (!playing || step >= last) return;
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, last)), scenario.steps[step].dur);
    return () => clearTimeout(t);
  }, [playing, step, last, scenario]);

  const select = useCallback((next: string) => { setId(next); setStep(0); setPlaying(true); }, []);
  return {
    scenario, step, playing, last,
    play: () => { if (step >= last) setStep(0); setPlaying(true); },
    pause: () => setPlaying(false),
    toggle: () => setPlaying((p) => !p),
    next: () => setStep((s) => Math.min(s + 1, last)),
    prev: () => setStep((s) => Math.max(s - 1, 0)),
    restart: () => { setStep(0); setPlaying(true); },
    goto: (n: number) => setStep(Math.max(0, Math.min(n, last))),
    select,
  };
}

/**
 * Inside the device frame. Embedded (?embed=1): the presenter drives the step and the app only draws it; a tap on the
 * highlighted action asks the presenter to move on. Standalone: the page plays the scenario itself.
 */
export function useAppDriver(scenarios: Scenario[]) {
  const [embedded, setEmbedded] = useState(false);
  const [remote, setRemote] = useState<{ id: string; step: number } | null>(null);
  const params = useRef<{ id?: string; step?: number }>({});
  const [ready, setReady] = useState(false);
  const local = usePlayer(scenarios, { playing: true });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const emb = q.get("embed") === "1";
    params.current = { id: q.get("s") ?? undefined, step: q.get("step") ? Number(q.get("step")) : undefined };
    const init = setTimeout(() => {
      setEmbedded(emb);
      if (params.current.id) {
        if (emb) setRemote({ id: params.current.id, step: params.current.step ?? 0 });
        else local.select(params.current.id);
      }
      // ?idle=1: open quietly on the empty screen, for live questions (presenter «زنده»).
      if (!emb && q.get("idle") === "1") local.pause();
      setReady(true);
    }, 0);
    if (!emb) return () => clearTimeout(init);
    const on = (e: MessageEvent<ToApp>) => {
      if (e.origin !== window.location.origin || e.data?.ns !== "demo" || e.data.type !== "set") return;
      setRemote({ id: e.data.scenario, step: e.data.step });
    };
    window.addEventListener("message", on);
    window.parent?.postMessage({ ns: "demo", type: "ready" } satisfies ToPresenter, window.location.origin);
    return () => { clearTimeout(init); window.removeEventListener("message", on); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once on mount
  }, []);
  const advance = useCallback(() => {
    if (embedded) window.parent?.postMessage({ ns: "demo", type: "advance" } satisfies ToPresenter, window.location.origin);
    else local.next();
  }, [embedded, local]);
  const scenario = embedded && remote ? scenarios.find((s) => s.id === remote.id) ?? scenarios[0] : local.scenario;
  const step = embedded && remote ? remote.step : local.step;
  return { ready, embedded, scenario, step, advance, local };
}
