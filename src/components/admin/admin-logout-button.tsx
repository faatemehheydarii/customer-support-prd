"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { clearAdminSessionMarker } from "./admin-session";
import { authClient } from "@/lib/auth-client";

export async function performAdminLogout() {
  const result = await authClient.signOut();
  if (result.error) return false;
  clearAdminSessionMarker();
  return true;
}

export function AdminLogoutButton() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function logout() {
    setErrorMessage("");
    startTransition(async () => {
      try {
        if (!(await performAdminLogout())) {
          setErrorMessage("خروج انجام نشد. دوباره تلاش کنید.");
          return;
        }
        router.replace("/admin/login");
        router.refresh();
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        setErrorMessage("خروج انجام نشد. دوباره تلاش کنید.");
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="outline" onClick={logout} disabled={isPending}>
        خروج
      </Button>
      {errorMessage && (
        <Alert variant="destructive" aria-live="polite">
          {errorMessage}
        </Alert>
      )}
    </div>
  );
}
