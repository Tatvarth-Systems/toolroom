import Link from "next/link";

import { getCategoryOverview, getGroupsWithCounts } from "@/catalog";
import { toneDotClasses } from "@/catalog/tones";
import { cn, pluralize } from "@/lib/utils";

import { IconChip } from "./icon-chip";

/** Renders a category's live count as a pill, or "Coming soon" when none of its tools are out yet. */
const CountPill = ({ live, planned }: { live: number; planned: number }) => (
  <span
    className={cn(
      "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[11px] tabular-nums",
      live > 0
        ? "border-border-strong bg-surface text-foreground"
        : "border-dashed border-border-strong text-muted",
    )}
  >
    {live > 0 ? pluralize(live, "tool") : `${planned} soon`}
  </span>
);

/**
 * The category board: one tone-coded tile per category, with its groups as
 * small peg links. Each tile stays the same size however many tools a category
 * holds, so the board scales to dozens of categories without turning into a
 * wall of cards. The whole tile opens the category; the pegs open a group.
 */
export const CategoryIndex = ({
  className,
  showDescriptions = true,
}: {
  className?: string;
  showDescriptions?: boolean;
}) => (
  <ul className={cn("grid gap-3 sm:grid-cols-2 xl:grid-cols-3", className)}>
    {getCategoryOverview().map((category) => (
      <li
        key={category.slug}
        className="group relative flex flex-col gap-3 overflow-hidden rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 top-0 h-0.5 opacity-70 transition-opacity group-hover:opacity-100",
            toneDotClasses[category.tone],
          )}
        />
        <div className="flex items-start gap-3">
          <IconChip icon={category.icon} tone={category.tone} />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold tracking-tight">
              {/* Stretched link: its ::before covers the tile, so the whole tile is clickable. */}
              <Link
                href={`/categories/${category.slug}`}
                className="group-hover:text-accent before:absolute before:inset-0 before:rounded-card"
              >
                {category.name}
              </Link>
            </h3>
            {showDescriptions && (
              <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">
                {category.description}
              </p>
            )}
          </div>
          <CountPill
            live={category.toolCount}
            planned={category.plannedCount}
          />
        </div>
        <ul
          aria-label={`${category.name} groups`}
          className="relative flex flex-wrap gap-1.5 pt-1"
        >
          {getGroupsWithCounts(category.slug).map((group) => (
            <li key={group.slug}>
              <Link
                href={`/categories/${category.slug}/${group.slug}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors hover:border-accent-bright hover:text-accent",
                  group.toolCount > 0
                    ? "border-border-strong bg-surface font-medium text-foreground"
                    : "border-border bg-surface-muted text-muted",
                )}
              >
                {group.toolCount > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      toneDotClasses[category.tone],
                    )}
                  />
                )}
                {group.name}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ul>
);
