import { CheckCircle2Icon, UserRoundIcon } from "lucide-react";
import { T } from "./texts";

// R1 (PRD-05a): only in H6 (registered) and H7 (support in chat, light green — DEC-272).
export function StatusBar({ state, supportName }: { state: string; supportName?: string }) {
  if (state === "H6")
    return (
      <div className="flex items-start gap-2 border-b bg-warning-subtle px-4 py-2 text-caption text-warning">
        <CheckCircle2Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        {T.statusRegistered}
      </div>
    );
  if (state === "H7")
    return (
      <div className="flex items-start gap-2 border-b bg-success-subtle px-4 py-2 text-caption text-success">
        <UserRoundIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
        {T.statusHuman(supportName ?? "")}
      </div>
    );
  return null;
}
