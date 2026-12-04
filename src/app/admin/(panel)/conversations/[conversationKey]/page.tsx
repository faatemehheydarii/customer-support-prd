import { notFound } from "next/navigation";
import { ConversationDetail } from "@/components/admin/conversation-detail";
import { requireAdminPage } from "@/app/admin/access";
import { mockAdminConversationDetails, mockAdminQueue } from "@/mocks/admin";

export default async function AdminConversationPage({
  params,
  searchParams,
}: PageProps<"/admin/conversations/[conversationKey]">) {
  const [{ conversationKey }, search] = await Promise.all([params, searchParams]);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (value !== undefined) query.set(key, value);
  }
  const queryString = query.toString();
  const returnTo = `/admin/conversations/${encodeURIComponent(conversationKey)}${queryString ? `?${queryString}` : ""}`;
  const admin = await requireAdminPage(returnTo);
  const conversation = mockAdminConversationDetails.find((item) => item.routeKey === conversationKey);
  const queueItem = mockAdminQueue.find((item) => item.routeKey === conversationKey);
  if (!conversation || !queueItem) notFound();
  const requestedReturnTo = Array.isArray(search.returnTo) ? search.returnTo[0] : search.returnTo;
  const returnHref = requestedReturnTo === "/admin/bot-conversations" ? requestedReturnTo : "/admin";

  return (
    <ConversationDetail
      conversation={conversation}
      queueItem={queueItem}
      currentAdminId={admin.id}
      returnHref={returnHref}
    />
  );
}
