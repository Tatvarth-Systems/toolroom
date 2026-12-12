import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getCategory, type ToolMeta } from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";

/** Renders a compact list of related tools for the tool page sidebar, with a link to the rest of the group. */
export const RelatedTools = ({
  tools,
  more,
}: {
  tools: readonly ToolMeta[];
  /** "See the whole group" link shown under the list. */
  more?: { label: string; href: string };
}) =>
  (tools.length > 0 || more) && (
    <section aria-labelledby="related-tools" className="space-y-3">
      <h2
        id="related-tools"
        className="text-[11px] font-medium tracking-wider text-muted uppercase"
      >
        {tools.length > 0 ? "Related tools" : "Keep exploring"}
      </h2>
      <ul className="space-y-1 empty:hidden">
        {tools.map((tool) => (
          <li key={tool.slug}>
            <Link
              href={`/tools/${tool.slug}`}
              className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-surface-muted"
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
      {more && (
        <Link
          href={more.href}
          className="inline-flex items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-accent"
        >
          {more.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </section>
  );
