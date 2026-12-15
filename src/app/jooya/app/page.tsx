import type { Metadata } from "next";
import { JooyaApp } from "@/demo/jooya/app";

export const metadata: Metadata = { title: "جویا — جستجوی مکالمه‌ای", description: "نیاز روزمره‌ات را به زبان خودت بپرس؛ جویا از سرویس‌های ایرانی جواب را کنار هم می‌آورد.", robots: { index: false } };

export default function Page() {
  return <JooyaApp />;
}
