import { ShieldCheck } from "lucide-react";

import { getCategory, type ToolMeta } from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";
import { ToolBadges } from "@/components/catalog/tool-badges";
import { Badge } from "@/components/ui/badge";

import { FavoriteButton } from "./favorite-button";

/** Renders a tool page's title block: icon, H1, tagline, badges and the save button. */
export const ToolHeader = ({ tool }: { tool: ToolMeta }) => {
  const tone = getCategory(tool.category)?.tone ?? "stone";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex gap-4">
        <IconChip icon={tool.icon} tone={tone} size="lg" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold sm:text-4xl">{tool.name}</h1>
          <p className="text-muted sm:text-lg">{tool.tagline}</p>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">
              <ShieldCheck aria-hidden="true" />
              Runs in your browser
            </Badge>
            <ToolBadges tool={tool} />
          </div>
        </div>
      </div>
      <div className="self-start">
        <FavoriteButton slug={tool.slug} />
      </div>
    </div>
  );
};
