import type { Metadata } from "next";
import { ChatScreen } from "@/components/chat/chat-screen";

export const metadata: Metadata = { title: "دستیار خرید و پشتیبانی لوازم خانگی" };

// SCR-01 v3: standalone web app (PRD-05a §5a.v3; EP-11 channel «app»).
export default function AppPage() {
  return <ChatScreen />;
}
