"use client";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, LaptopIcon, SmartphoneIcon, TabletIcon } from "@/components/icons/jooya-icons";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "@/demo/device-frame";
import type { Device } from "@/demo/types";

/**
 * The stand-alone demo environment (Ava, Dec 16): the Jooya app full-screen like a site opened on the computer.
 * The only control is a small round button bottom-left; its list puts the same app in a tablet or phone frame.
 */
const SRC = "/jooya/stage/app";
const OPTIONS: { d: Device; label: string; Icon: typeof LaptopIcon }[] = [{ d: "desktop", label: "دسکتاپ", Icon: LaptopIcon }, { d: "tablet", label: "تبلت", Icon: TabletIcon }, { d: "mobile", label: "موبایل", Icon: SmartphoneIcon }];

export function Stage() {
  const [device, setDevice] = useState<Device>("desktop");
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("mousedown", close); window.addEventListener("keydown", close);
    return () => { window.removeEventListener("mousedown", close); window.removeEventListener("keydown", close); };
  }, [open]);
  const Cur = OPTIONS.find((o) => o.d === device)!.Icon;

  return (
    <div className="h-dvh w-screen overflow-hidden bg-[#e9e2d6]">
      {device === "desktop"
        ? <iframe src={SRC} title="جویا" className="block h-dvh w-screen border-0" />
        : <div className="h-dvh p-6"><DeviceFrame key={device} device={device} src={SRC} title="جویا" maxScale={1} /></div>}
      {/* bottom-left on wide screens; on phones just to the right of the app's menu button (Ava, Dec 17) */}
      <div ref={menu} className="fixed bottom-4 end-4 z-50 max-sm:bottom-auto max-sm:end-[64px] max-sm:top-[14px]" dir="rtl">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-label="تغییر دستگاه" aria-expanded={open} title="تغییر دستگاه"
          className="flex size-9 items-center justify-center rounded-full bg-[#1a1714]/80 text-[#f7f2ea] opacity-50 shadow-md backdrop-blur transition hover:opacity-100 focus-visible:opacity-100"><Cur className="size-4" /></button>
        {open && (
          <ul className="absolute bottom-full end-0 mb-2 w-32 max-sm:bottom-auto max-sm:top-full max-sm:mb-0 max-sm:mt-2 overflow-hidden rounded-xl bg-[#fbf8f3] py-1 text-[12px] text-[#1a1714] shadow-lg ring-1 ring-[#1a1714]/10" role="listbox" aria-label="دستگاه">
            {OPTIONS.map(({ d, label, Icon }) => (
              <li key={d}><button type="button" role="option" aria-selected={device === d} onClick={() => { setDevice(d); setOpen(false); }}
                className={cn("flex w-full items-center gap-2 px-3 py-1.5 hover:bg-[#1a1714]/5", device === d && "font-bold")}><Icon className="size-3.5" />{label}{device === d && <CheckIcon className="ms-auto size-3.5" />}</button></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
