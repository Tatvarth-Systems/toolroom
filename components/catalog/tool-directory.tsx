"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import type { SearchEntry } from "@/catalog";
import { Input } from "@/components/ui/input";
import { MailLink } from "@/components/ui/mail-link";
import { searchTools } from "@/lib/search";
import { cn } from "@/lib/utils";

type DirectoryCategory = { slug: string; name: string; toolCount: number };

type ToolDirectoryProps = {
  categories: readonly DirectoryCategory[];
  entries: readonly SearchEntry[];
  /** Server-rendered tool cards keyed by slug, so icons and badges stay on the server. */
  cards: Readonly<Record<string, ReactNode>>;
};

/** Renders a grid of server-rendered cards for the given entries. */
const CardGrid = ({
  entries,
  cards,
}: {
  entries: readonly SearchEntry[];
  cards: ToolDirectoryProps["cards"];
}) => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {entries.map((entry) => (
      <li key={entry.slug} className="flex">
        {cards[entry.slug]}
      </li>
    ))}
  </ul>
);

/** All-tools directory with instant text search and category filter chips. */
export const ToolDirectory = ({
  categories,
  entries,
  cards,
}: ToolDirectoryProps) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const inCategory = useMemo(
    () =>
      category
        ? entries.filter((entry) => entry.category === category)
        : entries,
    [entries, category],
  );
  const matches = useMemo(
    () => searchTools(inCategory, deferredQuery),
    [inCategory, deferredQuery],
  );
  const searching = deferredQuery.trim().length > 0;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Filter ${entries.length} tools…`}
            aria-label="Filter tools"
            className="h-12 pl-10 text-base"
          />
        </div>
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {[
            { slug: null, name: "All", toolCount: entries.length },
            ...categories,
          ].map((chip) => (
            <button
              key={chip.slug ?? "all"}
              type="button"
              aria-pressed={category === chip.slug}
              onClick={() => setCategory(chip.slug)}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                category === chip.slug
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-muted hover:text-foreground",
              )}
            >
              {chip.name}{" "}
              <span className="font-mono text-xs opacity-70">
                {chip.toolCount}
              </span>
            </button>
          ))}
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

      {searching || category ? (
        <CardGrid entries={matches} cards={cards} />
      ) : (
        categories.map((group) => (
          <section
            key={group.slug}
            aria-labelledby={`group-${group.slug}`}
            className="space-y-4"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 id={`group-${group.slug}`} className="text-2xl font-bold">
                {group.name}
              </h2>
              <Link
                href={`/categories/${group.slug}`}
                className="text-sm font-medium text-muted hover:text-accent"
              >
                View category
              </Link>
            </div>
            <CardGrid
              entries={matches.filter((entry) => entry.category === group.slug)}
              cards={cards}
            />
          </section>
        ))
      )}
    </div>
  );
};
