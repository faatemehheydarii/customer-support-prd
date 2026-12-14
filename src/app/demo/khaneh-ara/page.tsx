import type { Metadata } from "next";
import { KhanehDemo } from "@/demo/khaneh/app";

export const metadata: Metadata = { title: "خانه‌آرا — نمونه‌ی تعاملی", robots: { index: false } };

export default function Page() {
  return <KhanehDemo />;
}
