import type { Metadata } from "next";
import { Presenter } from "@/demo/present";

export const metadata: Metadata = { title: "ارائه — خانه‌آرا و جویا", robots: { index: false } };

export default function Page() {
  return <Presenter />;
}
