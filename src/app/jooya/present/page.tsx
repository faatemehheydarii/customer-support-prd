import type { Metadata } from "next";
import { JooyaDeck } from "@/components/jooya-present/deck";

export const metadata: Metadata = { title: "جویا — ارائه", robots: { index: false } };

export default function Page() {
  return <JooyaDeck />;
}
