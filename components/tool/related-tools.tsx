import Link from "next/link";

import { getCategory, type ToolMeta } from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";

/** Renders a compact list of related tools for the tool page sidebar. */
export const RelatedTools = ({ tools }: { tools: readonly ToolMeta[] }) =>
  tools.length > 0 && (
    <section aria-labelledby="related-tools" className="space-y-3">
      <h2
        id="related-tools"
        className="font-sans text-sm font-semibold tracking-normal text-muted uppercase"
      >
        Related tools
      </h2>
      <ul className="space-y-1">
        {tools.map((tool) => (
          <li key={tool.slug}>
            <Link
              href={`/tools/${tool.slug}`}
              className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-surface-muted"
            >
              <IconChip
                icon={tool.icon}
                tone={getCategory(tool.category)?.tone ?? "stone"}
                size="sm"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{tool.name}</span>
                <span className="block truncate text-xs text-muted">
                  {tool.tagline}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
