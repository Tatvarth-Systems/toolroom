import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-surface-muted text-muted border-border",
  accent: "bg-accent-soft text-accent border-transparent",
  success: "bg-success-soft text-success border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
} as const;

type BadgeProps = ComponentProps<"span"> & { tone?: keyof typeof tones };

/** Renders a small pill label such as "New", "Beta" or "Runs locally". */
export const Badge = ({
  tone = "neutral",
  className,
  ...props
}: BadgeProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium [&_svg]:size-3.5",
      tones[tone],
      className,
    )}
    {...props}
  />
);
