"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";

import type { SearchEntry } from "@/catalog";
import { toneClasses } from "@/catalog/tones";
import { Kbd } from "@/components/ui/kbd";
import { MailLink } from "@/components/ui/mail-link";
import { onOpenSearch } from "@/lib/open-search";
import { searchTools } from "@/lib/search";
import { useSearchIndex } from "@/lib/search-index";
import { useShortcutLabel } from "@/lib/shortcut-label";
import { useRecents } from "@/lib/storage";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 8;

type Group = { label?: string; entries: SearchEntry[] };

/** Returns whether a key event comes from a field where "/" should be typed, not open search. */
const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Builds the result groups: recent + popular tools for an empty query, ranked matches otherwise. */
const buildGroups = (
  entries: SearchEntry[] | null,
  query: string,
  recentSlugs: readonly string[],
): Group[] => {
  if (!entries) return [];
  if (query.trim()) {
    return [{ entries: searchTools(entries, query, MAX_RESULTS) }];
  }
  const toolEntries = entries.filter((entry) => entry.kind === "tool");
  const recent = recentSlugs
    .map((slug) => toolEntries.find((entry) => entry.slug === slug))
    .filter((entry): entry is SearchEntry => Boolean(entry))
    .slice(0, 4);
  const popular = toolEntries
    .filter((entry) => !recent.includes(entry))
    .slice(0, MAX_RESULTS - recent.length);
  return [
    { label: "Recently used", entries: recent },
    { label: "Popular tools", entries: popular },
  ].filter((group) => group.entries.length > 0);
};

/** Header search button plus the ⌘K / "/" tool search dialog. */
export const SearchPalette = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const shortcut = useShortcutLabel();
  const [requested, setRequested] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const entries = useSearchIndex(requested);
  const recents = useRecents();

  const groups = useMemo(
    () => buildGroups(entries, query, recents),
    [entries, query, recents],
  );
  const results = groups.flatMap((group) => group.entries);
  const activeIndex = Math.min(active, Math.max(results.length - 1, 0));
  const activeEntry = results[activeIndex];

  /** Opens the dialog and starts loading the index on first use. */
  const show = () => {
    setRequested(true);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  };

  /** Closes the dialog and navigates to the chosen result. */
  const go = (entry: SearchEntry) => {
    dialogRef.current?.close();
    router.push(entry.href);
  };

  useEffect(() => {
    /** Opens search on ⌘K / Ctrl+K anywhere, or "/" outside text fields. */
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const commandK =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !isTypingTarget(event.target);
      if (commandK || slash) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const unsubscribe = onOpenSearch(show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (activeEntry) {
      document
        .getElementById(`search-option-${activeEntry.id}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [activeEntry]);

  /** Handles arrow-key movement and Enter inside the search box. */
  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + results.length) % results.length);
    } else if (event.key === "Enter" && activeEntry) {
      event.preventDefault();
      go(activeEntry);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search tools"
        className="flex size-9 cursor-pointer items-center justify-center gap-2 rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground md:h-9 md:w-56 md:justify-start md:border md:border-border md:bg-surface md:px-3 md:text-sm"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">Search tools…</span>
        <Kbd className="ml-auto hidden md:inline-flex">{shortcut}</Kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search tools"
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        onClick={(event) => {
          // A click on the dialog element itself is a click on the backdrop.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="mx-auto mt-[12vh] max-h-[70vh] w-[min(36rem,calc(100%-2rem))] overflow-hidden rounded-xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="flex max-h-[70vh] flex-col">
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="Search tools, categories and roles…"
              aria-label="Search tools"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="search-results"
              aria-activedescendant={
                activeEntry && `search-option-${activeEntry.id}`
              }
              autoComplete="off"
              spellCheck={false}
              className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70 [&::-webkit-search-cancel-button]:hidden"
            />
            <Kbd>Esc</Kbd>
          </div>

          <div
            id="search-results"
            role="listbox"
            aria-label="Tools"
            className="flex-1 overflow-y-auto p-2"
          >
            {!entries && (
              <p className="px-3 py-6 text-center text-sm text-muted">
                Loading tools…
              </p>
            )}
            {entries && results.length === 0 && (
              <div className="space-y-1 px-3 py-6 text-center text-sm text-muted">
                <p>No tools match “{query.trim()}” yet.</p>
                <MailLink
                  subject={`Tool request: ${query.trim()}`}
                  className="font-medium text-accent underline-offset-4 hover:underline"
                >
                  Request this tool
                </MailLink>
              </div>
            )}
            {groups.map((group) => (
              <div
                key={group.label ?? "results"}
                role="group"
                aria-label={group.label ?? "Results"}
              >
                {group.label && (
                  <p className="px-3 pt-2 pb-1 text-xs font-medium text-muted">
                    {group.label}
                  </p>
                )}
                {group.entries.map((entry) => {
                  const selected = entry === activeEntry;
                  return (
                    <div
                      key={entry.id}
                      id={`search-option-${entry.id}`}
                      role="option"
                      aria-selected={selected}
                      tabIndex={-1}
                      onClick={() => go(entry)}
                      onKeyDown={(event) => event.key === "Enter" && go(entry)}
                      onMouseMove={() => setActive(results.indexOf(entry))}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5",
                        selected && "bg-surface-muted",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{entry.name}</p>
                        <p className="truncate text-xs text-muted">
                          {entry.tagline}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                          toneClasses[entry.tone],
                        )}
                      >
                        {entry.categoryName}
                      </span>
                      {selected && (
                        <CornerDownLeft
                          className="size-4 shrink-0 text-muted"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="hidden items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-muted sm:flex">
            <span className="flex items-center gap-1.5">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> to move
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>↵</Kbd> to open
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>Esc</Kbd> to close
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
};
