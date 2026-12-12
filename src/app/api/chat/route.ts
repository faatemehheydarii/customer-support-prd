import { currentView } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";

// GET the customer's conversation view (polled every few seconds for live updates). ?widget=<key> for the widget.
export async function GET(req: Request) {
  const c = await channelOr404(new URL(req.url).searchParams.get("widget"));
  if ("error" in c) return c.error;
  return currentView(c.channel);
}
