import Link from "next/link";
import { Server, ShieldCheck } from "lucide-react";

import {
  getAudience,
  getCategory,
  toolProcessing,
  type ToolMeta,
} from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";
import { ToolBadges } from "@/components/catalog/tool-badges";
import { Badge } from "@/components/ui/badge";

import { FavoriteButton } from "./favorite-button";

/** Renders a tool page's title block: icon, H1, tagline, where it runs, who it's for and the save button. */
export const ToolHeader = ({ tool }: { tool: ToolMeta }) => {
  const tone = getCategory(tool.category)?.tone ?? "stone";
  const roles = tool.audiences
    .map(getAudience)
    .filter((audience) => audience !== undefined);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex gap-4">
        <IconChip icon={tool.icon} tone={tone} size="lg" />
        <div className="space-y-2.5">
          <h1 className="text-3xl font-semibold sm:text-4xl">{tool.name}</h1>
          <p className="text-muted sm:text-lg">{tool.tagline}</p>
          <div className="flex flex-wrap items-center gap-2">
            {toolProcessing(tool) === "browser" ? (
              <Badge tone="success">
                <ShieldCheck aria-hidden="true" />
                Runs in your browser
              </Badge>
            ) : (
              <Badge tone="warning">
                <Server aria-hidden="true" />
                Uses a server
              </Badge>
            )}
            <ToolBadges tool={tool} />
          </div>
          {roles.length > 0 && (
            <p className="text-sm text-muted">
              Useful for{" "}
              {roles.map((role, index) => (
                <span key={role.slug}>
                  {index > 0 && (index === roles.length - 1 ? " and " : ", ")}
                  <Link
                    href={`/for/${role.slug}`}
                    className="text-foreground underline-offset-4 hover:text-accent hover:underline"
                  >
                    {role.name.toLowerCase()}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
      <div className="self-start">
        <FavoriteButton slug={tool.slug} />
      </div>
    </div>
  );
};
