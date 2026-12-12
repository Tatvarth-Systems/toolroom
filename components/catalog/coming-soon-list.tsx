import { Hourglass } from "lucide-react";

import type { PlannedTool } from "@/catalog";
import { cn } from "@/lib/utils";

/** Lists planned tools as quiet, non-clickable "Coming soon" entries. */
export const ComingSoonList = ({
  tools,
  className,
}: {
  tools: readonly PlannedTool[];
  className?: string;
}) =>
  tools.length > 0 && (
    <ul
      aria-label="Coming soon"
      className={cn("grid gap-2 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {tools.map((tool) => (
        <li
          key={tool.slug}
          className="flex min-w-0 items-center gap-2.5 rounded-md border border-dashed border-border-strong/70 px-3 py-2.5 text-sm text-muted"
        >
          <Hourglass className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{tool.name}</span>
          <span className="ml-auto shrink-0 text-xs text-muted/80">Soon</span>
        </li>
      ))}
    </ul>
  );
