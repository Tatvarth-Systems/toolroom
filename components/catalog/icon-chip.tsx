import type { LucideIcon } from "lucide-react";

import { toneClasses, type Tone } from "@/catalog/tones";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-8 rounded-lg [&_svg]:size-4",
  md: "size-10 rounded-lg [&_svg]:size-5",
  lg: "size-14 rounded-xl [&_svg]:size-7",
} as const;

type IconChipProps = {
  icon: LucideIcon;
  tone: Tone;
  size?: keyof typeof sizes;
  className?: string;
};

/** Renders an icon on a soft tinted tile; the tint identifies the category. */
export const IconChip = ({
  icon: Icon,
  tone,
  size = "md",
  className,
}: IconChipProps) => (
  <span
    className={cn(
      "inline-flex shrink-0 items-center justify-center",
      toneClasses[tone],
      sizes[size],
      className,
    )}
  >
    <Icon aria-hidden="true" />
  </span>
);
