import { PanelShell } from "@/components/shared/panel-shell";
import { requireStoreRole } from "@/server/auth/guards";

// Store panel shell (PRD-05c). Owner: Codex. Nav items follow PRD-05c.
export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStoreRole();
  const nav = [
    { href: "/store", label: "بررسی موجودی" },
    { href: "/store/products", label: "محصولات و گونه‌ها" },
    { href: "/store/attributes", label: "ویژگی‌های کاتالوگ" },
    { href: "/store/knowledge", label: "دانشنامه فروشگاه" },
  ];
  if (user.storeRole === "manager") {
    nav.push(
      { href: "/store/settings", label: "تنظیمات" },
      { href: "/store/users", label: "کاربران و مجوزها" },
      { href: "/store/report", label: "گزارش" },
    );
  }

  return (
    <PanelShell
      title="پنل فروشگاه"
      nav={nav}
    >
      {children}
    </PanelShell>
  );
}
