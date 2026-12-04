"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { Panel } from "@/lib/panels";
import { cn } from "@/lib/utils";

export function SignOutButton({ panel, className }: { panel: Panel; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={cn("underline-offset-4 hover:underline", className)}
      onClick={async () => {
        await authClient.signOut();
        router.replace(`/login/${panel}`);
        router.refresh();
      }}
    >
      خروج
    </button>
  );
}
