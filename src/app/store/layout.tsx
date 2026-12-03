import { PanelShell } from "@/components/shared/panel-shell";

// Store panel shell (PRD-05c). Owner: Codex. Nav items follow PRD-05c.
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanelShell
      title="پنل فروشگاه"
      nav={[
        { href: "/store", label: "بررسی موجودی" },
        { href: "/store/products", label: "محصولات و گونه‌ها" },
        { href: "/store/attributes", label: "ویژگی‌های کاتالوگ" },
        { href: "/store/knowledge", label: "دانشنامه فروشگاه" },
        { href: "/store/settings", label: "تنظیمات" },
        { href: "/store/users", label: "کاربران و مجوزها" },
        { href: "/store/report", label: "گزارش" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
