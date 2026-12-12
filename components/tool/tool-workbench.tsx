import type { ReactNode } from "react";

import { toolProcessing, type ToolMeta } from "@/catalog";
import { cn } from "@/lib/utils";

import { FavoriteButton } from "./favorite-button";

/** Frames the interactive tool as a workbench: a strip saying where it runs, with the save button, above the tool itself. */
export const ToolWorkbench = ({
  tool,
  children,
}: {
  tool: ToolMeta;
  children: ReactNode;
}) => {
  const local = toolProcessing(tool) === "browser";

  return (
    <section
      aria-label={tool.name}
      className="overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_24px_48px_-32px_rgb(28_25_23/0.35)]"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-surface-muted px-4 py-2.5 sm:px-6">
        <p
          className={cn(
            "flex items-center gap-2 text-sm font-medium",
            local ? "text-success" : "text-warning",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              local ? "bg-success" : "bg-warning",
            )}
          />
          {local ? "Runs in your browser" : "Uses a server"}
          <span className="hidden font-normal text-muted sm:inline">
            {local
              ? "· nothing you enter is uploaded"
              : "· this page explains what is sent"}
          </span>
        </p>
        <div className="ml-auto">
          <FavoriteButton slug={tool.slug} />
        </div>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
};
