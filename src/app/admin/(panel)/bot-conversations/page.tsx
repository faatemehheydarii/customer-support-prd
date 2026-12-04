import { requireAdminPage } from "@/app/admin/access";
import { BotConversations } from "@/components/admin/bot-conversations";
import { buildBotReviewItems } from "@/domain/admin/bot-review";
import { botConversations } from "@/server/admin/conversations";

export const dynamic = "force-dynamic";

export default async function AdminBotConversationsPage() {
  const user = await requireAdminPage("/admin/bot-conversations");
  const { queueItems, details } = await botConversations(user.id);
  const items = buildBotReviewItems(queueItems, details);

  return <BotConversations items={items} now={new Date().toISOString()} />;
}
