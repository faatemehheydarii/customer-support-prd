import * as React from "react";
import { cn } from "@/lib/utils";

function Avatar({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-label text-secondary-foreground", className)} {...props} />;
}

export { Avatar };
