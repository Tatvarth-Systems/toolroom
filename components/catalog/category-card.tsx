import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Category, WithToolCount } from "@/catalog";

import { IconChip } from "./icon-chip";

/** Renders a category as a clickable card with icon, description and tool count. */
export const CategoryCard = ({
  category,
}: {
  category: WithToolCount<Category>;
}) => (
  <Link
    href={`/categories/${category.slug}`}
    className="group flex h-full flex-col gap-4 rounded-card border border-border bg-surface p-5 transition-colors hover:border-border-strong hover:bg-surface-muted/50"
  >
    <div className="flex items-center justify-between">
      <IconChip icon={category.icon} tone={category.tone} />
      <ArrowRight
        className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
        aria-hidden="true"
      />
    </div>
    <div className="space-y-1.5">
      <h3 className="text-lg font-bold">{category.name}</h3>
      <p className="line-clamp-2 text-sm leading-snug text-muted">
        {category.description}
      </p>
    </div>
    <p className="mt-auto font-mono text-xs text-muted">
      {category.toolCount} {category.toolCount === 1 ? "tool" : "tools"}
    </p>
  </Link>
);
