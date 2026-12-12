import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getCategory, type ToolMeta } from "@/catalog";
import { toneTextClasses } from "@/catalog/tones";
import { cn } from "@/lib/utils";

import { IconChip } from "./icon-chip";
import { ToolBadges } from "./tool-badges";

/** Renders a tool as a clickable card: tinted icon, name, tagline, and its category in the category's colour. */
export const ToolCard = ({
  tool,
  className,
}: {
  tool: ToolMeta;
  className?: string;
}) => {
  const category = getCategory(tool.category);
  const tone = category?.tone ?? "stone";

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className={cn(
        "group flex flex-col gap-4 rounded-card border border-border bg-surface p-4 shadow-[0_1px_0_var(--border)] transition-[translate,box-shadow,border-color] hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_6px_16px_-8px_rgb(28_25_23/0.25)]",
        className,
      )}
    >
      <div className="flex items-start gap-3">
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
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-dashed border-border pt-3 text-xs">
        <span className={cn("font-medium", toneTextClasses[tone])}>
          {category?.shortName ?? tool.category}
        </span>
        <span className="flex items-center gap-1 text-muted transition-colors group-hover:text-accent">
          Open
          <ArrowRight
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
};
