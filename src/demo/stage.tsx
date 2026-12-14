"use client";
import { useEffect, useRef, useState } from "react";
import { DeviceFrame } from "./device-frame";
import { usePlayer } from "./player";
import type { Device, Scenario, ToApp, ToPresenter } from "./types";

/**
 * A device that plays one scripted scenario, chosen by the page around it (the landing's story column picks the
 * scenario of the story in view). Loads when it scrolls into view.
 */
export function ScenarioStage({ device, scenarios, scenarioId, app, title, url, className }: { device: Device; scenarios: Scenario[]; scenarioId: string; app: string; title: string; url?: string; className?: string }) {
  const p = usePlayer(scenarios, { id: scenarioId, playing: true });
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [initial] = useState(scenarioId);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { select } = p;
  useEffect(() => { select(scenarioId); }, [scenarioId, select]);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ ns: "demo", type: "set", scenario: p.scenario.id, step: p.step } satisfies ToApp, window.location.origin);
  }, [p.scenario.id, p.step, on]);
  useEffect(() => {
    const onMsg = (e: MessageEvent<ToPresenter>) => {
      if (e.origin !== window.location.origin || e.data?.ns !== "demo" || e.source !== frame.current?.contentWindow) return;
      if (e.data.type === "ready") frame.current?.contentWindow?.postMessage({ ns: "demo", type: "set", scenario: p.scenario.id, step: p.step } satisfies ToApp, window.location.origin);
      if (e.data.type === "advance") p.next();
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [p]);
  return (
    <div ref={box} className={className}>
      {on && <DeviceFrame ref={frame} device={device} src={`${app}?embed=1&s=${initial}&step=0`} title={title} url={url} />}
    </div>
  );
}
