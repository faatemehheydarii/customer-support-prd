import { PanelShell } from "@/components/shared/panel-shell";

// Add each navigation link in the same change that makes its page available.
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanelShell
      title="پنل فروشگاه"
      nav={[
        { href: "/store", label: "بررسی موجودی" },
        { href: "/store/products", label: "محصولات و گونه‌ها" },
        { href: "/store/knowledge", label: "دانشنامه فروشگاه" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
