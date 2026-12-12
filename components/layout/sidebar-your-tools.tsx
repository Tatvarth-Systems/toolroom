"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { SearchEntry } from "@/catalog";
import { toneDotClasses } from "@/catalog/tones";
import { useSearchIndex } from "@/lib/search-index";
import { useFavorites, useRecents } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { rowClasses, SidebarHeading } from "./sidebar-nav";

const MAX_PER_LIST = 5;

/** Renders one labelled list of the visitor's tools. */
const ToolList = ({
  label,
  entries,
}: {
  label: string;
  entries: readonly SearchEntry[];
}) => {
  const pathname = usePathname();

  return (
    entries.length > 0 && (
      <div>
        <p className="px-2.5 pt-1 pb-0.5 text-xs text-muted/80">{label}</p>
        <ul className="space-y-px">
          {entries.map((entry) => {
            const active = pathname === entry.href;
            return (
              <li key={entry.id}>
                <Link
                  href={entry.href}
                  aria-current={active ? "page" : undefined}
                  className={rowClasses(active)}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "ml-1 size-1.5 shrink-0 rounded-full",
                      toneDotClasses[entry.tone],
                    )}
                  />
                  <span className="truncate">{entry.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    )
  );
};

/** The visitor's saved and recently used tools, read from this browser only; hidden on a first visit. */
export const SidebarYourTools = () => {
  const favorites = useFavorites();
  const recents = useRecents();
  const hasHistory = favorites.length + recents.length > 0;
  const entries = useSearchIndex(hasHistory);

  if (!hasHistory || !entries) return null;

  const tools = new Map(
    entries
      .filter((entry) => entry.kind === "tool")
      .map((entry) => [entry.slug, entry]),
  );
  /** Maps slugs to known tools, dropping ones that no longer exist. */
  const resolve = (slugs: readonly string[]) =>
    slugs
      .map((slug) => tools.get(slug))
      .filter((entry): entry is SearchEntry => Boolean(entry))
      .slice(0, MAX_PER_LIST);

  const saved = resolve(favorites);
  const recent = resolve(recents.filter((slug) => !favorites.includes(slug)));
  if (saved.length + recent.length === 0) return null;

  return (
    <section aria-labelledby="sidebar-your-tools">
      <SidebarHeading id="sidebar-your-tools">Your tools</SidebarHeading>
      <div className="space-y-1">
        <ToolList label="Saved" entries={saved} />
        <ToolList label="Recent" entries={recent} />
      </div>
    </section>
  );
};
