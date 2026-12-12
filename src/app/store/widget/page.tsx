import { headers } from "next/headers";
import { PageHeader } from "@/components/shared/page-header";
import { WidgetForm } from "@/components/store/v3-forms";
import { requireStoreRole } from "@/server/auth/guards";
import { storeOf } from "@/server/store/v3";

export const dynamic = "force-dynamic";

// SCR-35 ویجت (PRD-05c §5c.v3; EP-11 US-11-03). Only the manager edits.
export default async function WidgetPage() {
  const user = await requireStoreRole();
  const s = user.storeId ? await storeOf(user.storeId) : null;
  if (!s) return <p className="text-body">حساب شما به فروشگاهی وصل نیست.</p>;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="ویجت" description="دستیار خرید و پشتیبانی روی سایت فروشگاه شما، فقط با محصولات خودتان." />
      <WidgetForm canEdit={user.storeRole === "manager"} value={{ enabled: s.widgetEnabled, domains: s.widgetDomains, welcome: s.widgetWelcome, freshnessMinutes: s.freshnessMinutes, key: s.widgetKey, origin }} />
    </div>
  );
}
