import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { AccessError, requireStoreRole } from "@/server/auth/guards";
import { listAttributes } from "@/server/store/catalog";
import { CatalogAttributesEditor } from "./catalog-attributes-editor";

export const dynamic = "force-dynamic";

export default async function StoreAttributesPage() {
  const user = await requireStoreRole().catch((error: unknown) => {
    if (!(error instanceof AccessError)) throw error;
    if (error.status === 401) redirect("/login/store?next=%2Fstore%2Fattributes");
    redirect("/denied?panel=store");
  });
  const attributes = await listAttributes();
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "products" && permission.level === "edit");

  return (
    <div className="space-y-6">
      <PageHeader
        title="ویژگی‌های کاتالوگ"
        description="ویژگی‌هایی که دستیار برای پیشنهاد محصول و جایگزین به کار می‌برد."
      />
      <CatalogAttributesEditor attributes={attributes} canEdit={canEdit} />
    </div>
  );
}
