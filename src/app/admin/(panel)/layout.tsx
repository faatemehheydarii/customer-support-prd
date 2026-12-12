import { PanelShell } from "@/components/shared/panel-shell";
import { AdminPanelControls } from "@/components/admin/admin-panel-controls";
import { currentUser } from "@/server/auth/guards";
import { pauseState } from "@/server/admin/conversations";


export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const [user, pause] = await Promise.all([currentUser(), pauseState()]);
  const userName = user?.isSupportAdmin
    ? `${[user.firstName, user.lastName].filter(Boolean).join(" ")} · ادمین پشتیبانی`
    : undefined;

  return (
    <PanelShell
      title="پنل ادمین"
      userName={userName}
      nav={[
        { href: "/admin", label: "صف اقدام" },
        { href: "/admin/bot-conversations", label: "گفت‌وگوهای دستیار" },
        { href: "/admin/partners", label: "درخواست‌های همکاری" },
      ]}
    >
      <AdminPanelControls pause={pause} />
      {children}
    </PanelShell>
  );
}
