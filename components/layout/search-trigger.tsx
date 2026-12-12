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
      className="flex h-14 w-full max-w-xl cursor-text items-center gap-3 rounded-xl border border-border-strong bg-surface px-4 text-left text-muted shadow-[inset_0_-2px_0_var(--border),0_8px_24px_-16px_rgb(28_25_23/0.35)] transition-colors hover:border-accent-bright"
    >
      <Search className="size-5 shrink-0 text-accent" aria-hidden="true" />
      <span className="flex-1 text-base">
        Search {toolCount} free {toolCount === 1 ? "tool" : "tools"}…
      </span>
      <Kbd className="hidden sm:inline-flex">{shortcut}</Kbd>
    </button>
  );
};
