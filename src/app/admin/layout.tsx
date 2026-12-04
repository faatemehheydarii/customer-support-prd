import "./admin-panel.css";
import { PanelShell } from "@/components/shared/panel-shell";

// Admin panel shell (PRD-05b). Owner: Codex. Nav items follow PRD-05b.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-panel">
      <PanelShell
        title="پنل ادمین"
        nav={[
          { href: "/admin", label: "صف اقدام" },
          { href: "/admin/bot-conversations", label: "گفت‌وگوهای دستیار" },
        ]}
      >
        {children}
      </PanelShell>
    </div>
  );
}
