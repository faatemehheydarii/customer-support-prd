import { ActionQueue } from "@/components/admin/action-queue";
import { requireAdminPage } from "@/app/admin/access";
import { listQueue } from "@/server/admin/conversations";
import type { MockAdminQueueItem } from "@/mocks/admin";

export default async function AdminQueuePage() {
  const admin = await requireAdminPage("/admin");
  let items: MockAdminQueueItem[] = [];
  let loadState: "ready" | "error" = "ready";

  try {
    items = await listQueue(admin.id);
  } catch (error) {
    console.error("[admin.queue] failed to load queue", error instanceof Error ? error.name : "unknown");
    loadState = "error";
  }

  return <ActionQueue items={items} now={new Date().toISOString()} loadState={loadState} />;
}
