import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AdminLogoutButton } from "./admin-logout-button";
import { AssistantPauseControl } from "./assistant-pause-control";

export function AdminPanelControls({ pause }: { pause: { paused: boolean; since: string | null; by: string | null } }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
      <AssistantPauseControl {...pause} />
      <div className="flex items-center gap-3 self-end sm:self-auto">
      <Button asChild variant="outline">
        <Link href="/admin/change-password">تغییر رمز</Link>
      </Button>
      <AdminLogoutButton />
      </div>
    </div>
  );
}
