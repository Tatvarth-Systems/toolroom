import Link from "next/link";

import { getCategoryOverview, getGroupsWithCounts } from "@/catalog";
import { cn, describeToolCounts } from "@/lib/utils";

import { IconChip } from "./icon-chip";

/**
 * A dense index of every category with its groups as links. Each entry stays
 * the same size however many tools a category holds, so the index scales to
 * dozens of categories without turning into a wall of cards.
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
        className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
      >
        <div className="flex items-start gap-3">
          <IconChip icon={category.icon} tone={category.tone} />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold tracking-tight">
              <Link
                href={`/categories/${category.slug}`}
                className="hover:text-accent"
              >
                {category.name}
              </Link>
            </h3>
            <p className="text-xs text-muted">
              {describeToolCounts(category.toolCount, category.plannedCount)}
            </p>
          </div>
        </div>
        {showDescriptions && (
          <p className="line-clamp-2 text-sm leading-snug text-muted">
            {category.description}
          </p>
        )}
        <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t border-border pt-3 text-sm">
          {getGroupsWithCounts(category.slug).map((group) => (
            <li key={group.slug}>
              <Link
                href={`/categories/${category.slug}/${group.slug}`}
                className={cn(
                  "transition-colors hover:text-accent",
                  group.toolCount > 0 ? "text-foreground" : "text-muted",
                )}
              >
                {group.name}
              </Link>
            </li>
          ))}
        </ul>
      </li>
    ))}
  </ul>
);
