"use client";

import type { CSSProperties } from "react";

export type Preset<T> = { name: string; value: T };

/** A row of ready-made looks, each shown as a small sample. */
export const PresetRow = <T,>({
  presets,
  look,
  onPick,
}: {
  presets: readonly Preset<T>[];
  /** Styles the sample of a preset. */
  look: (value: T) => CSSProperties;
  onPick: (value: T) => void;
}) => (
  <div
    role="group"
    aria-label="Ready-made looks"
    className="flex flex-wrap gap-3"
  >
    {presets.map(({ name, value }) => (
      <button
        key={name}
        type="button"
        onClick={() => onPick(value)}
        className="cursor-pointer space-y-1 rounded-md text-xs text-muted hover:text-foreground"
      >
        <span
          aria-hidden="true"
          className="block h-10 w-16 rounded-md border border-border-strong"
          style={look(value)}
        />
        <span className="block">{name}</span>
      </button>
    ))}
  </div>
);
