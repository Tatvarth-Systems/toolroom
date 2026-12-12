"use client";

import Link from "next/link";

import type { SearchEntry } from "@/catalog";
import { toneDotClasses } from "@/catalog/tones";
import { Container } from "@/components/ui/container";
import { useSearchIndex } from "@/lib/search-index";
import { useFavorites, useRecents } from "@/lib/storage";
import { cn } from "@/lib/utils";

/** Renders one labelled row of tool links. */
const ToolRow = ({
  label,
  entries,
}: {
  label: string;
  entries: readonly SearchEntry[];
}) =>
  entries.length > 0 && (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <h3 className="w-32 shrink-0 font-sans text-sm font-semibold tracking-normal text-muted">
        {label}
      </h3>
      <ul className="flex flex-wrap gap-2">
        {entries.map((entry) => (
          <li key={entry.slug}>
            <Link
              href={`/tools/${entry.slug}`}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-medium shadow-xs transition-colors hover:border-border-strong"
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  toneDotClasses[entry.tone],
                )}
                aria-hidden="true"
              />
              {entry.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

/** Shows returning visitors their saved and recently used tools; renders nothing on a first visit. */
export const YourTools = ({ className }: { className?: string }) => {
  const favorites = useFavorites();
  const recents = useRecents();
  const hasHistory = favorites.length + recents.length > 0;
  const entries = useSearchIndex(hasHistory);

  if (!hasHistory || !entries) return null;

  const bySlug = new Map(
    entries
      .filter((entry) => entry.kind === "tool")
      .map((entry) => [entry.slug, entry]),
  );
  /** Maps slugs to known entries, dropping tools that no longer exist. */
  const resolve = (slugs: readonly string[]) =>
    slugs
      .map((slug) => bySlug.get(slug))
      .filter((entry): entry is SearchEntry => Boolean(entry));

  const saved = resolve(favorites);
  const recent = resolve(
    recents.filter((slug) => !favorites.includes(slug)),
  ).slice(0, 6);
  if (saved.length + recent.length === 0) return null;

  return (
    <section aria-labelledby="your-tools" className={className}>
      <Container>
        <div className="space-y-4 rounded-card border border-border bg-surface p-4">
          <h2 id="your-tools" className="sr-only">
            Your tools
          </h2>
          <ToolRow label="Saved" entries={saved} />
          <ToolRow label="Recently used" entries={recent} />
        </div>
      </Container>
    </section>
  );
};
