import type { ComponentProps } from "react";

import { fieldClasses } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** A small text field for a table; its label is read aloud but not shown. */
export const CellInput = ({
  label,
  className,
  onText,
  ...props
}: Omit<ComponentProps<"input">, "onChange"> & {
  label: string;
  onText: (value: string) => void;
}) => (
  <input
    aria-label={label}
    autoComplete="off"
    className={cn(fieldClasses, "h-9 px-2", className)}
    onChange={(event) => onText(event.target.value)}
    {...props}
  />
);
