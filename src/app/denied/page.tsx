import { Suspense } from "react";
import { DeniedCard } from "@/components/auth/denied-card";

// ENV-40b: signed in, but this account has no role for the panel.
export default function DeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4">
      <Suspense>
        <DeniedCard />
      </Suspense>
    </main>
  );
}
