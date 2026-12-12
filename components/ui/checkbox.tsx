import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
  label: ReactNode;
};

/** Renders a native checkbox with its label, tinted with the accent color. */
export const Checkbox = ({ label, className, ...props }: CheckboxProps) => (
  <label
    className={cn(
      "inline-flex cursor-pointer items-center gap-2 text-sm select-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
      className,
    )}
  >
    <input type="checkbox" className="size-4 accent-accent" {...props} />
    {label}
  </label>
);
