"use client";
import { MapPinIcon, ScaleIcon, ShieldCheckIcon } from "lucide-react";
import { DeviceShowcase } from "@/demo/showcase";

// Hero prototype (Ava, Dec 14): the whole purchase plays inside an iPhone 17 — ask, search across stores, compare,
// address on the map, demo payment — then the price-comparison scenario. Short tags sit outside the device.
export function HeroPhone() {
  return (
    <div className="relative flex flex-col items-center gap-3">
      <span className="flex flex-wrap justify-center gap-1.5 text-caption">
        {[[ScaleIcon, "مقایسه از چند فروشگاه"], [MapPinIcon, "آدرس روی نقشه"], [ShieldCheckIcon, "پرداخت نمایشی"]].map(([I, t]) => {
          const Icon = I as typeof ScaleIcon;
          return <span key={t as string} className="flex items-center gap-1 rounded-full bg-card px-2.5 py-1 shadow-sm"><Icon className="size-3.5" aria-hidden />{t as string}</span>;
        })}
      </span>
      <DeviceShowcase device="mobile" src="/demo/khaneh-ara?s=buy&loop=buy,price&chrome=0" title="خانه‌آرا — نمونه‌ی خرید یخچال" dark className="h-[560px] sm:h-[620px]" />
      <span className="text-center text-caption text-muted-foreground">نمونه‌ی تعاملی · داده‌ها نمونه‌اند · روی دکمه‌ی سبز بزنید تا جلو برود</span>
    </div>
  );
}
