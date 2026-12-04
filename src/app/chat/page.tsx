import type { Metadata } from "next";
import { ChatScreen } from "@/components/chat/chat-screen";

export const metadata: Metadata = { title: "پشتیبانی آنلاین — فروشگاه نمایشی" };

// SCR-01 (PRD-05a). Phase 1: mock conversation; see change add-chat-page.
export default function ChatPage() {
  return <ChatScreen />;
}
