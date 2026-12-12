import Link from "next/link";

import type { Audience, WithToolCount } from "@/catalog";
import { cn } from "@/lib/utils";

/** Renders audiences as pill links to their /for/<slug> pages. */
export const AudienceLinks = ({
  audiences,
  activeSlug,
  className,
}: {
  audiences: readonly WithToolCount<Audience>[];
  activeSlug?: string;
  className?: string;
}) => (
  <ul className={cn("flex flex-wrap gap-2", className)}>
    {audiences.map(({ slug, name, icon: Icon, toolCount }) => (
      <li key={slug}>
        <Link
          href={`/for/${slug}`}
          aria-current={slug === activeSlug ? "page" : undefined}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
            slug === activeSlug
              ? "border-accent-bright bg-accent-soft text-accent"
              : "border-border-strong bg-surface hover:border-accent-bright hover:text-accent",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {name}
          <span className="font-mono text-xs text-muted">{toolCount}</span>
        </Link>
      </li>
    ))}
  </ul>
);
