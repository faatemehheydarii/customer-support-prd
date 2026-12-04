import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function StoreForbiddenPage() {
  return (
    <EmptyState
      title="دسترسی رد شد"
      description="این بخش فقط برای مدیر فروشگاه است."
      action={<Button asChild variant="outline"><Link href="/store">بازگشت به پنل</Link></Button>}
    />
  );
}
