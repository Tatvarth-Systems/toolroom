import type { ToolMeta } from "@/catalog";
import { cn } from "@/lib/utils";

import { ToolCard } from "./tool-card";

/** Lays out tool cards in a responsive grid. */
export const ToolGrid = ({
  tools,
  className,
}: {
  tools: readonly ToolMeta[];
  className?: string;
}) => (
  <ul className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
    {tools.map((tool) => (
      <li key={tool.slug} className="flex">
        <ToolCard tool={tool} className="flex-1" />
      </li>
    ))}
  </ul>
);
