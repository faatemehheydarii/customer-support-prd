"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "./device-frame";
import type { Device } from "./types";

/** A device mockup on a page: the prototype runs inside; it only loads when it scrolls into view. */
export function DeviceShowcase({ device, src, title, url, className, dark }: { device: Device; src: string; title: string; url?: string; className?: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("relative w-full min-w-0", className)}>
      {on ? <DeviceFrame device={device} src={src} title={title} url={url} dark={dark} /> : <div className="h-full w-full" />}
    </div>
  );
}
