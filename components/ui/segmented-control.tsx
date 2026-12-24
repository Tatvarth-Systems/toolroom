"use client";

import { cn } from "@/lib/utils";

type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Renders a row of mutually exclusive toggle buttons, e.g. Format | Minify. */
export const SegmentedControl = <T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) => (
  <div
    role="group"
    aria-label={label}
    className={cn(
      "inline-flex rounded-lg border border-border bg-surface-muted p-0.5",
      className,
    )}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-8 cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors",
            active
              ? "bg-surface text-foreground shadow-[0_1px_0_var(--border-strong),0_1px_2px_rgb(0_0_0/0.06)]"
              : "text-muted hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);
