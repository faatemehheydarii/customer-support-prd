import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { PANELS, type Panel } from "@/lib/panels";

export function generateStaticParams() {
  return [{ panel: "admin" }, { panel: "store" }];
}

export default async function LoginPage({ params }: { params: Promise<{ panel: string }> }) {
  const { panel } = await params;
  if (panel === "admin") redirect("/admin/login"); // admin login lives in the admin panel
  if (!(panel in PANELS)) notFound();
  const p = panel as Panel;
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm rounded-lg border bg-card p-6 shadow-sm">
        <h1 className="mb-6 text-title font-semibold">{PANELS[p].loginTitle}</h1>
        <Suspense>
          <LoginForm panel={p} />
        </Suspense>
      </div>
    </main>
  );
}
