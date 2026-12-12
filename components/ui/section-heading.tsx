import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/** Renders a section's H2 with an optional one-line description and "see all" link. */
export const SectionHeading = ({
  id,
  title,
  description,
  href,
  linkLabel,
  className,
}: {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  href?: string;
  linkLabel?: string;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-wrap items-end justify-between gap-x-6 gap-y-2",
      className,
    )}
  >
    <div className="space-y-1">
      <h2 id={id} className="text-xl font-semibold sm:text-2xl">
        {title}
      </h2>
      {description && (
        <p className="max-w-2xl text-sm text-muted">{description}</p>
      )}
    </div>
    {href && (
      <Link
        href={href}
        className="group inline-flex shrink-0 items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 py-1 text-sm font-medium text-foreground transition-colors hover:border-accent-bright hover:text-accent"
      >
        {linkLabel}
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    )}
  </div>
);
