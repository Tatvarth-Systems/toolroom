import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-accent text-accent-foreground shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-accent-hover active:translate-y-px active:shadow-none",
  secondary:
    "bg-surface text-foreground border border-border-strong shadow-[inset_0_-2px_0_var(--border)] hover:bg-surface-muted active:translate-y-px active:shadow-none",
  ghost: "text-muted hover:text-foreground hover:bg-surface-muted",
} as const;

const sizes = {
  sm: "h-8 gap-1.5 rounded-md px-3 text-sm",
  md: "h-9 gap-2 rounded-md px-4 text-sm",
  lg: "h-11 gap-2 rounded-lg px-5 text-[0.9375rem]",
  icon: "size-9 rounded-md",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

/** Returns button classes so links and other elements can look like buttons. */
export const buttonVariants = ({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-[color,background-color,border-color,translate] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    variants[variant],
    sizes[size],
    className,
  );

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Renders a styled button; defaults to type="button" so it never submits a form by accident. */
export const Button = ({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={buttonVariants({ variant, size, className })}
    {...props}
  />
);
