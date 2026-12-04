import { notFound } from "next/navigation";
import { ConversationDetail } from "@/components/admin/conversation-detail";
import { requireAdminPage } from "@/app/admin/access";
import { db } from "@/server/db/client";
import { conversationDetail, listQueue } from "@/server/admin/conversations";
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
  const requestedReturnTo = Array.isArray(search.returnTo) ? search.returnTo[0] : search.returnTo;
  const returnHref = requestedReturnTo === "/admin/bot-conversations" ? requestedReturnTo : "/admin";

  if (returnHref === "/admin/bot-conversations") {
    const conversation = mockAdminConversationDetails.find((item) => item.routeKey === conversationKey);
    const queueItem = mockAdminQueue.find((item) => item.routeKey === conversationKey);
    if (!conversation || !queueItem) notFound();

    return (
      <ConversationDetail
        conversation={conversation}
        queueItem={queueItem}
        assistantPaused={false}
        returnHref={returnHref}
      />
    );
  }

  const conversation = await conversationDetail(conversationKey, admin.id);
  if (!conversation) notFound();
  const [items, settings] = await Promise.all([
    listQueue(admin.id),
    db.storeSettings.findUnique({ where: { id: 1 }, select: { assistantPaused: true } }),
  ]);
  const queueItem = items.find((item) => item.routeKey === conversationKey);
  if (!queueItem) notFound();

  return (
    <ConversationDetail
      conversation={conversation}
      queueItem={queueItem}
      assistantPaused={settings?.assistantPaused ?? false}
      returnHref={returnHref}
    />
  );
}
