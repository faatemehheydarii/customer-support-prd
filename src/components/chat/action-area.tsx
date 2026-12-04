"use client";
import { useState } from "react";
import { HeadsetIcon, RotateCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MessageAction } from "@/contracts/chat";
import { T } from "./texts";

// Separate full-width action area under the last assistant message (DEC-272).
// Only the last message is actionable; older ones render disabled with their choice (PRD-05a §5a.3).
type Props = {
  action: MessageAction;
  active: boolean;
  onConfirm: (yes: boolean) => void;
  onSend: (text: string) => void;
  onHuman: () => void;
  onRetryHandoff: () => void;
};

export function ActionArea({ action, active, onConfirm, onSend, onHuman, onRetryHandoff }: Props) {
  return (
    <div className="-mx-4 flex flex-col gap-3 bg-success-subtle px-4 py-3">
      {action.kind === "confirm" && (
        <div className="flex flex-col gap-2">
          <span className="text-label">{T.confirmQuestion}</span>
          <div className="flex flex-wrap gap-2">
            {(["yes", "no"] as const).map((v) => (
              <Button
                key={v}
                size="sm"
                variant={action.selected === v ? "default" : "outline"}
                disabled={!active || action.selected !== null}
                onClick={() => onConfirm(v === "yes")}
              >
                {v === "yes" ? T.confirmYes : T.confirmNo}
              </Button>
            ))}
          </div>
        </div>
      )}
      {action.kind === "clarify" && <Clarify action={action} active={active} onSend={onSend} />}
      {action.kind === "handoff" && (
        <Button size="sm" variant="outline" className="w-fit text-primary" disabled={!active} onClick={onHuman}>
          <HeadsetIcon />
          {action.label}
        </Button>
      )}
      {action.kind === "retry_handoff" && (
        <Button size="sm" variant="outline" className="w-fit" disabled={!active} onClick={onRetryHandoff}>
          <RotateCwIcon />
          {T.retry}
        </Button>
      )}
      {action.kind === "starters" && (
        <div className="flex flex-wrap gap-2">
          {action.options.map((o) => (
            <Button key={o} size="sm" variant="outline" disabled={!active} onClick={() => onSend(o)}>
              {o}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

// Multi-attribute clarification (DEC-294): one choice per group, changeable; send after all groups chosen.
function Clarify({ action, active, onSend }: { action: Extract<MessageAction, { kind: "clarify" }>; active: boolean; onSend: (t: string) => void }) {
  const [picked, setPicked] = useState<(string | null)[]>(action.selected ?? action.groups.map(() => null));
  const done = picked.every(Boolean);
  const single = action.groups.length === 1;
  return (
    <div className="flex flex-col gap-3">
      {action.groups.map((g, gi) => (
        <div key={g.label} className="flex flex-col gap-1">
          {!single && <span className="text-caption text-muted-foreground">{g.label}</span>}
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={g.label}>
            {g.options.map((o) => (
              <Button
                key={o}
                size="sm"
                role="radio"
                aria-checked={picked[gi] === o}
                variant={picked[gi] === o ? "default" : "outline"}
                disabled={!active}
                className={cn(!active && picked[gi] !== o && "opacity-50")}
                onClick={() => {
                  if (single) return onSend(o);
                  setPicked((p) => p.map((x, i) => (i === gi ? o : x)));
                }}
              >
                {o}
              </Button>
            ))}
          </div>
        </div>
      ))}
      {!single && active && (
        <div className="flex items-center gap-3">
          <Button size="sm" disabled={!done} onClick={() => onSend(picked.join(" "))}>
            {T.send}
          </Button>
          <span className="text-caption text-muted-foreground">{T.clarifyHint}</span>
        </div>
      )}
    </div>
  );
}
