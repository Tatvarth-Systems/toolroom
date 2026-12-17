"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { MailLink } from "@/components/ui/mail-link";
import { Select } from "@/components/ui/select";
import { searchTools } from "@/lib/search";

/** What the directory needs to filter and sort one tool. */
export type DirectoryEntry = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categoryName: string;
  keywords: readonly string[];
  addedAt: string;
};

/** A category in the grouped view, with its groups and the tools in each. */
export type DirectorySection = {
  slug: string;
  name: string;
  groups: readonly { slug: string; name: string; tools: readonly string[] }[];
};

type Sort = "category" | "newest";

type ToolDirectoryProps = {
  sections: readonly DirectorySection[];
  entries: readonly DirectoryEntry[];
  /** Server-rendered rows keyed by slug, so icons and badges stay on the server. */
  rows: Readonly<Record<string, ReactNode>>;
};

/** Renders a grid of the server-rendered rows for the given slugs. */
const RowGrid = ({
  slugs,
  rows,
}: {
  slugs: readonly string[];
  rows: ToolDirectoryProps["rows"];
}) => (
  <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 xl:grid-cols-3">
    {slugs.map((slug) => (
      <li key={slug}>{rows[slug]}</li>
    ))}
  </ul>
);

/**
 * The all-tools directory: compact rows grouped by category and group, with
 * instant filtering, a category filter and a newest-first view. Rows are
 * light, so the page stays fast with hundreds of tools.
 */
export const ToolDirectory = ({
  sections,
  entries,
  rows,
}: ToolDirectoryProps) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<Sort>("category");
  const deferredQuery = useDeferredValue(query);
  const searching = deferredQuery.trim().length > 0;

  const inCategory = useMemo(
    () =>
      category
        ? entries.filter((entry) => entry.category === category)
        : entries,
    [entries, category],
  );
  const matches = useMemo(() => {
    if (searching) return searchTools(inCategory, deferredQuery);
    return sort === "newest"
      ? [...inCategory].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
      : inCategory;
  }, [inCategory, deferredQuery, searching, sort]);
  const flat = searching || sort === "newest";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Filter ${entries.length} tools…`}
            aria-label="Filter tools"
            className="pl-9"
          />
        </div>
        <div className="flex gap-3">
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Category"
            className="flex-1 sm:flex-none"
          >
            <option value="">All categories</option>
            {sections.map((section) => (
              <option key={section.slug} value={section.slug}>
                {section.name}
              </option>
            ))}
          </Select>
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            aria-label="Order"
            disabled={searching}
            className="flex-1 sm:flex-none"
          >
            <option value="category">By category</option>
            <option value="newest">Newest first</option>
          </Select>
        </div>
      </div>

      <p className="sr-only" role="status">
        {matches.length} {matches.length === 1 ? "tool" : "tools"} shown
      </p>

      {matches.length === 0 && (
        <div className="rounded-card border border-dashed border-border-strong p-10 text-center">
          <p className="font-medium">
            No tools match “{deferredQuery.trim()}”.
          </p>
          <p className="mt-1 text-sm text-muted">
            Try a different word, or{" "}
            <MailLink
              subject={`Tool request: ${deferredQuery.trim()}`}
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              request this tool
            </MailLink>
            .
          </p>
        </div>
      )}

      {flat ? (
        matches.length > 0 && (
          <RowGrid slugs={matches.map((entry) => entry.slug)} rows={rows} />
        )
      ) : (
        <div className="space-y-10">
          {sections
            .filter((section) => !category || section.slug === category)
            .map((section) => (
              <section
                key={section.slug}
                aria-labelledby={`dir-${section.slug}`}
                className="space-y-4"
              >
                <div className="flex items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
                  <h2
                    id={`dir-${section.slug}`}
                    className="text-lg font-semibold"
                  >
                    {section.name}
                  </h2>
                  <Link
                    href={`/categories/${section.slug}`}
                    className="text-sm font-medium text-accent underline-offset-4 hover:underline"
                  >
                    View category
                  </Link>
                </div>
                {section.groups.map((group) => (
                  <div key={group.slug} className="space-y-1">
                    <h3 className="px-2 font-display text-sm font-semibold tracking-normal text-muted">
                      <Link
                        href={`/categories/${section.slug}/${group.slug}`}
                        className="hover:text-foreground"
                      >
                        {group.name}
                      </Link>
                    </h3>
                    <RowGrid slugs={group.tools} rows={rows} />
                  </div>
                ))}
              </section>
            ))}
        </div>
      )}
    </div>
  );
};
