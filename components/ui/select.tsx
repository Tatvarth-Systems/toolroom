import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { fieldClasses } from "./input";

/** Renders a native select with the shared field styling. */
export const Select = ({ className, ...props }: ComponentProps<"select">) => (
  <select
    className={cn(fieldClasses, "h-9 w-auto pr-8", className)}
    {...props}
  />
);
