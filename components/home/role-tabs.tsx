"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type RoleTab = { slug: string; label: string; panel: ReactNode };

/** Tabs that switch between roles; each panel is server-rendered and only shown when its tab is selected. */
export const RoleTabs = ({ tabs }: { tabs: readonly RoleTab[] }) => {
  const baseId = useId();
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /** Moves between tabs with the arrow, Home and End keys, as the ARIA tabs pattern expects. */
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const targets: Record<string, number> = {
      ArrowRight: (selected + 1) % tabs.length,
      ArrowLeft: (selected - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Roles"
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 sm:mx-0 sm:px-0"
      >
        {tabs.map((tab, index) => {
          const active = index === selected;
          return (
            <button
              key={tab.slug}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.slug}`}
              aria-selected={active}
              aria-controls={`${baseId}-panel-${tab.slug}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={onKeyDown}
              className={cn(
                "relative shrink-0 cursor-pointer px-3 pt-1 pb-3 text-sm font-medium whitespace-nowrap transition-colors",
                "after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full",
                active
                  ? "text-foreground after:bg-accent-bright"
                  : "text-muted hover:text-foreground hover:after:bg-border-strong",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.slug}
          role="tabpanel"
          id={`${baseId}-panel-${tab.slug}`}
          aria-labelledby={`${baseId}-tab-${tab.slug}`}
          hidden={index !== selected}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
};
