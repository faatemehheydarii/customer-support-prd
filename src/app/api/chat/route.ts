import { currentView } from "@/server/chat/respond";

// GET the customer's conversation view (polled every few seconds for live updates).
export async function GET() {
  return currentView();
}
