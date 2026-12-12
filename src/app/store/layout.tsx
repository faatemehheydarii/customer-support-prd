import { PanelShell, type NavItem } from "@/components/shared/panel-shell";
import { currentUser } from "@/server/auth/guards";

// Store panel shell (PRD-05c R0-a, DEC-316): staff do not see «کاربران و مجوزها» and «گزارش».
const NAV: (NavItem & { managerOnly?: boolean })[] = [
  // v3 menu (PRD-05c §5c.v3)
  { href: "/store", label: "وضعیت داده" },
  { href: "/store/offers", label: "پیشنهادهای فروش" },
  { href: "/store/branches", label: "شعبه‌ها و سیاست‌ها" },
  { href: "/store/widget", label: "ویجت" },
  { href: "/store/settings", label: "تنظیمات" },
  { href: "/store/users", label: "کاربران و مجوزها", managerOnly: true },
  { href: "/store/report", label: "گزارش", managerOnly: true },
];

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const isManager = user?.storeRole === "manager";
  const nav = NAV.filter((item) => isManager || !item.managerOnly).map(({ href, label }) => ({ href, label }));
  return (
    <PanelShell
      title="پنل فروشگاه"
      nav={nav}
      userName={user?.name}
      roleLabel={user?.storeRole ? (isManager ? "مدیر" : "کارمند") : undefined}
      passwordHref="/store/change-password"
    >
      {children}
    </PanelShell>
  );
}
