import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Renders a bordered surface used for tool panels, tiles and callouts. */
export const Card = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    className={cn(
      "rounded-card border border-border bg-surface text-foreground",
      className,
    )}
    {...props}
  />
);
