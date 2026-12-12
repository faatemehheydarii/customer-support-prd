export type Category = "inventory" | "products" | "knowledge" | "settings";
export type Level = "edit" | "view";
export type LastChange = { by: string; at: string } | undefined;

export const CATEGORY_INFO: { key: Category; label: string; help: string }[] = [
  { key: "inventory", label: "وضعیت داده", help: "دیدن وضعیت داده و همگام‌سازی قیمت و موجودی." },
  { key: "products", label: "شعبه‌ها و سیاست‌ها", help: "ویرایش شعبه‌های حضوری و سیاست‌های ارسال، مرجوعی و پرداخت." },
  { key: "knowledge", label: "دانشنامه فروشگاه", help: "در این نسخه استفاده نمی‌شود." },
  { key: "settings", label: "تنظیمات", help: "در این نسخه استفاده نمی‌شود." },
];

export type StaffRow = {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  role: "manager" | "staff" | null;
  isActive: boolean;
  permissions: Partial<Record<Category, Level>>;
  permissionChanges: Partial<Record<Category, { by: string; at: string }>>;
};
