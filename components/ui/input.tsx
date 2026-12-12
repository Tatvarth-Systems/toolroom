import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const fieldClasses =
  "w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted/70 transition-colors hover:border-border-strong focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/30";

/** Renders a single-line text field with the shared field styling. */
export const Input = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(fieldClasses, "h-10", className)} {...props} />
);
