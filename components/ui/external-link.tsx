import type { ComponentProps } from "react";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

type ExternalLinkProps = Omit<ComponentProps<"a">, "target" | "rel"> & {
  href: string;
  /** Shows a small ↗ arrow after the text. */
  showIcon?: boolean;
};

/** Link to another site; always opens in a new tab without giving that page access to this one. */
export const ExternalLink = ({
  href,
  showIcon = false,
  className,
  children,
  ...props
}: ExternalLinkProps) => (
  // eslint-disable-next-line no-restricted-syntax -- the one place a raw external <a> is allowed.
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(showIcon && "inline-flex items-center gap-0.5", className)}
    {...props}
  >
    {children}
    {showIcon && <ArrowUpRight className="size-[0.9em]" aria-hidden="true" />}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);
