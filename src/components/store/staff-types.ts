export type Category = "inventory" | "products" | "knowledge" | "settings";
export type Level = "edit" | "view";
export type LastChange = { by: string; at: string } | undefined;

export const CATEGORY_INFO: { key: Category; label: string; help: string }[] = [
  { key: "inventory", label: "بررسی موجودی", help: "تأیید و اصلاح موجودی گونه‌ها." },
  { key: "products", label: "محصولات و گونه‌ها", help: "افزودن و ویرایش محصول، گونه و عکس." },
  { key: "knowledge", label: "دانشنامه فروشگاه", help: "نوشتن و تأیید پاسخ‌های سیاست‌ها و پرسش‌های پرتکرار." },
  { key: "settings", label: "تنظیمات", help: "آستانه اعتبار، ساعات کاری، مسیر تماس و رفتار دستیار." },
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
