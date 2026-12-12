"use client";

import { Search } from "lucide-react";

import { Kbd } from "@/components/ui/kbd";
import { openSearch } from "@/lib/open-search";
import { useShortcutLabel } from "@/lib/shortcut-label";

/** Large search-box-shaped button on the home page that opens the search palette. */
export const SearchTrigger = ({ toolCount }: { toolCount: number }) => {
  const shortcut = useShortcutLabel();

  return (
    <button
      type="button"
      onClick={openSearch}
      className="flex h-14 w-full max-w-xl cursor-text items-center gap-3 rounded-xl border border-border-strong bg-surface px-4 text-left text-muted shadow-sm transition-colors hover:border-accent/60"
    >
      <Search className="size-5 shrink-0" aria-hidden="true" />
      <span className="flex-1 text-base">
        Search {toolCount} free {toolCount === 1 ? "tool" : "tools"}…
      </span>
      <Kbd className="hidden sm:inline-flex">{shortcut}</Kbd>
    </button>
  );
};
