import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Renders a keyboard key hint such as ⌘K. */
export const Kbd = ({ className, ...props }: ComponentProps<"kbd">) => (
  <kbd
    className={cn(
      "inline-flex h-5 min-w-5 items-center justify-center rounded border border-b-2 border-border-strong bg-surface px-1 font-mono text-[11px] font-medium text-muted",
      className,
    )}
    {...props}
  />
);
