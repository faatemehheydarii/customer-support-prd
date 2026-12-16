import type { Metadata } from "next";
import { Stage } from "@/components/jooya-present/stage";

export const metadata: Metadata = { title: "جویا — محیط نمایشی", robots: { index: false } };

export default function Page() {
  return <Stage />;
}
