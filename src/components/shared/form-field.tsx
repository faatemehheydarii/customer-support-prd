import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Label, control, help text and error in fixed places (design.md). */
export function FormField({ id, label, help, error, children, className }: { id: string; label: string; help?: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {help && !error && <p id={`${id}-help`} className="text-caption text-muted-foreground">{help}</p>}
      {error && <p id={`${id}-error`} className="text-caption text-destructive">{error}</p>}
    </div>
  );
}
