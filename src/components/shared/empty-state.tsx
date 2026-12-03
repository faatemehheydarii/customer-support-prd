import { cn } from "@/lib/utils";

export function EmptyState({ title, description, action, icon, className }: { title: string; description?: string; action?: React.ReactNode; icon?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-card px-6 py-12 text-center", className)}>
      {icon && <div className="mb-2 text-muted-foreground [&_svg]:size-8">{icon}</div>}
      <p className="text-title font-semibold">{title}</p>
      {description && <p className="max-w-md text-body text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
