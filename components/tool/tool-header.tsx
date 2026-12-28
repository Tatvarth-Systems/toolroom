import Link from "next/link";

import { getAudience, getCategory, type ToolMeta } from "@/catalog";
import { toneTextClasses } from "@/catalog/tones";
import { IconChip } from "@/components/catalog/icon-chip";
import { ToolBadges } from "@/components/catalog/tool-badges";
import { cn, inSentence } from "@/lib/utils";

/** Renders a tool page's title block: icon, category, H1, tagline and who it's for. */
export const ToolHeader = ({ tool }: { tool: ToolMeta }) => {
  const category = getCategory(tool.category);
  const tone = category?.tone ?? "stone";
  const roles = tool.audiences
    .map(getAudience)
    .filter((audience) => audience !== undefined);

  return (
    <div className="flex gap-4">
      <IconChip icon={tool.icon} tone={tone} size="lg" />
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {category && (
            <Link
              href={`/categories/${category.slug}`}
              className={cn(
                "text-sm font-medium underline-offset-4 hover:underline",
                toneTextClasses[tone],
              )}
            >
              {category.shortName}
            </Link>
          )}
          <ToolBadges tool={tool} />
        </div>
        <h1 className="text-3xl font-semibold sm:text-4xl">{tool.name}</h1>
        <p className="text-muted sm:text-lg">{tool.tagline}</p>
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
                  {inSentence(role.name)}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
};
