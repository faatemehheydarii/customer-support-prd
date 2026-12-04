import { ActionQueue } from "@/components/admin/action-queue";
import { mockAdminQueue } from "@/mocks/admin";
import { requireAdminPage } from "@/app/admin/access";

export default async function AdminQueuePage() {
  const admin = await requireAdminPage("/admin");
  return <ActionQueue items={mockAdminQueue} currentAdminId={admin.id} />;
}
