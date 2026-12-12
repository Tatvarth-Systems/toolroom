import Link from "next/link";

import { getCategory, type ToolMeta } from "@/catalog";
import { cn } from "@/lib/utils";

import { IconChip } from "./icon-chip";
import { ToolBadges } from "./tool-badges";

/** Renders a tool as a clickable card with icon, name, tagline and badges. */
export const ToolCard = ({
  tool,
  className,
}: {
  tool: ToolMeta;
  className?: string;
}) => {
  const tone = getCategory(tool.category)?.tone ?? "stone";

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className={cn(
        "group flex gap-4 rounded-card border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-surface-muted/50",
        className,
      )}
    >
      <IconChip icon={tool.icon} tone={tone} />
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-sans text-base font-semibold tracking-normal group-hover:text-accent">
            {tool.name}
          </h3>
          <ToolBadges tool={tool} />
        </div>
        <p className="text-sm leading-snug text-muted">{tool.tagline}</p>
      </div>
    </Link>
  );
};
