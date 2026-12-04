import { ActionQueue } from "@/components/admin/action-queue";
import { mockAdminQueue } from "@/mocks/admin";

export default function AdminQueuePage() {
  return <ActionQueue items={mockAdminQueue} />;
}
