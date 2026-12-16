import type { Metadata } from "next";
import { JooyaApp } from "@/demo/jooya/app";

// The stand-alone demo's copy of the Jooya app (Ava, Dec 16): same screens and behaviour as /jooya/app, on its own
// route so the demo environment never touches the main app's address.
export const metadata: Metadata = { title: "جویا", robots: { index: false } };

export default function Page() {
  return <JooyaApp />;
}
