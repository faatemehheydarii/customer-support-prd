import { requireAdminPage } from "@/app/admin/access";
import { BotConversations } from "@/components/admin/bot-conversations";
import { buildBotReviewItems } from "@/domain/admin/bot-review";
import { mockAdminConversationDetails, mockAdminQueue, mockQueueNow } from "@/mocks/admin";

export default async function AdminBotConversationsPage() {
  await requireAdminPage("/admin/bot-conversations");
  const items = buildBotReviewItems(mockAdminQueue, mockAdminConversationDetails);

  return <BotConversations items={items} now={mockQueueNow} />;
}
