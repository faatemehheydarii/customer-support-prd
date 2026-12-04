import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAccessDeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>دسترسی رد شد</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>حساب شما به این پنل دسترسی ندارد.</p>
          <AdminLogoutButton />
        </CardContent>
      </Card>
    </main>
  );
}
