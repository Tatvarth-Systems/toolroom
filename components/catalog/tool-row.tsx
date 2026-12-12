import Link from "next/link";

import { getCategory, type ToolMeta } from "@/catalog";
import { cn } from "@/lib/utils";

import { IconChip } from "./icon-chip";
import { ToolBadges } from "./tool-badges";

/** Renders a tool as one compact row (icon, name, tagline); used where many tools are listed. */
export const ToolRow = ({
  tool,
  className,
}: {
  tool: ToolMeta;
  className?: string;
}) => (
  <Link
    href={`/tools/${tool.slug}`}
    className={cn(
      "group flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface-muted",
      className,
    )}
  >
    <IconChip
      icon={tool.icon}
      tone={getCategory(tool.category)?.tone ?? "stone"}
      size="sm"
    />
    <span className="min-w-0 flex-1">
      <span className="flex items-center gap-2">
        <span className="truncate text-sm font-medium group-hover:text-accent">
          {tool.name}
        </span>
        <ToolBadges tool={tool} />
      </span>
      <span className="block truncate text-xs text-muted">{tool.tagline}</span>
    </span>
  </Link>
);
