import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("flex gap-3 rounded-md border p-4 text-body [&>svg]:size-5 [&>svg]:shrink-0", {
  variants: {
    variant: {
      info: "border-info/30 bg-info-subtle text-info",
      warning: "border-warning/30 bg-warning-subtle text-warning",
      success: "border-success/30 bg-success-subtle text-success",
      destructive: "border-destructive/30 bg-danger-subtle text-destructive",
      neutral: "bg-muted text-foreground",
    },
  },
  defaultVariants: { variant: "neutral" },
});

function Alert({ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return <div role="alert" className={cn(alertVariants({ variant }), className)} {...props} />;
}

export { Alert };
