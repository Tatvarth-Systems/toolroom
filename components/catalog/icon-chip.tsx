import type { LucideIcon } from "lucide-react";

import { toneClasses, toneSoftClasses, type Tone } from "@/catalog/tones";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-7 rounded-md [&_svg]:size-4",
  md: "size-9 rounded-lg [&_svg]:size-[1.125rem]",
  lg: "size-12 rounded-lg [&_svg]:size-6",
} as const;

type IconChipProps = {
  icon: LucideIcon;
  tone: Tone;
  size?: keyof typeof sizes;
  className?: string;
};

/** Renders an icon on a tile tinted in its category's tone. */
export const IconChip = ({
  icon: Icon,
  tone,
  size = "md",
  className,
}: IconChipProps) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center justify-center ring-1 ring-current/15 ring-inset",
      toneClasses[tone],
      toneSoftClasses[tone],
      sizes[size],
      className,
    )}
  >
    <Icon aria-hidden="true" />
  </span>
);
