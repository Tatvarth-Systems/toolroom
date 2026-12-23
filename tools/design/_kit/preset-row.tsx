"use client";

import type { CSSProperties } from "react";

export type Preset<T> = { name: string; value: T };

/** A row of ready-made looks, each shown as a small sample. */
export const PresetRow = <T,>({
  presets,
  look,
  stage,
  onPick,
}: {
  presets: readonly Preset<T>[];
  /** Styles the sample of a preset. */
  look: (value: T) => CSSProperties;
  /** Color behind a smaller sample, for looks that reach past their own edges. */
  stage?: string;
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
        {stage ? (
          <span
            aria-hidden="true"
            className="grid h-14 w-20 place-items-center overflow-hidden rounded-md border border-border-strong"
            style={{ backgroundColor: stage }}
          >
            <span className="block h-6 w-10 rounded-sm" style={look(value)} />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="block h-10 w-16 rounded-md border border-border-strong"
            style={look(value)}
          />
        )}
        <span className="block">{name}</span>
      </button>
    ))}
  </div>
);
