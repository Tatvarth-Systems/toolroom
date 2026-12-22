"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

type ColumnPickerProps = {
  label: string;
  headers: readonly string[];
  selected: readonly number[];
  onChange: (selected: number[]) => void;
  /** Text for the button that clears the choice, e.g. "All columns"; leave out to hide it. */
  noneLabel?: string;
  className?: string;
};

/** Row of toggle buttons for choosing one or more columns by name. */
export const ColumnPicker = ({
  label,
  headers,
  selected,
  onChange,
  noneLabel,
  className,
}: ColumnPickerProps) => {
  /** Adds or removes one column, keeping the columns in table order. */
  const toggle = (index: number) =>
    onChange(
      selected.includes(index)
        ? selected.filter((entry) => entry !== index)
        : [...selected, index].sort((a, b) => a - b),
    );
  const chip =
    "cursor-pointer rounded-md border px-2.5 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("space-y-1.5", className)}
    >
      <p className="text-sm text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {noneLabel !== undefined && (
          <button
            type="button"
            aria-pressed={selected.length === 0}
            onClick={() => onChange([])}
            className={cn(
              chip,
              selected.length === 0
                ? "border-ring bg-accent-soft font-medium"
                : "border-border bg-surface hover:bg-surface-muted",
            )}
          >
            {noneLabel}
          </button>
        )}
        {headers.map((header, index) => {
          const active = selected.includes(index);
          return (
            <button
              key={`${index}-${header}`}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(index)}
              className={cn(
                chip,
                "max-w-56 truncate",
                active
                  ? "border-ring bg-accent-soft font-medium"
                  : "border-border bg-surface hover:bg-surface-muted",
              )}
            >
              {header || `Column ${index + 1}`}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/** Keeps a column choice only while the columns stay the same, so a new file starts fresh. */
export const columnKey = (headers: readonly string[] | undefined): string =>
  (headers ?? []).join("\u0000");

const NONE: number[] = [];

/** Holds a choice of columns that resets itself when a file with different columns is loaded. */
export const useColumnSelection = (headers: readonly string[] | undefined) => {
  const key = columnKey(headers);
  const [state, setState] = useState<{ key: string; selected: number[] }>({
    key: "",
    selected: NONE,
  });
  const selected = state.key === key ? state.selected : NONE;
  /** Replaces the chosen columns. */
  const setSelected = (next: number[]) => setState({ key, selected: next });
  return [selected, setSelected] as const;
};
