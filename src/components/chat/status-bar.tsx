import { UserRoundIcon } from "lucide-react";
import { T } from "./texts";

// R1 (PRD-05a): only in H6 (registered) and H7 (support in chat, light green — DEC-272).
export function StatusBar({ state, supportName }: { state: string; supportName?: string }) {
  if (state === "H6")
    return (
      <div className="mx-4 mt-3 flex items-start gap-3 rounded-2xl bg-foreground px-4 py-3 text-body text-background">
        <span className="mt-1.5 live-dot shrink-0" aria-hidden />
        {T.statusRegistered}
      </div>
    );
  if (state === "H7")
    return (
      <div className="mx-4 mt-3 flex items-start gap-3 rounded-2xl bg-lime px-4 py-3 text-body text-foreground">
        <UserRoundIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
        {T.statusHuman(supportName ?? "")}
      </div>
    );
  return null;
}
