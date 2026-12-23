"use client";

import { cn } from "@/lib/utils";

import { SPOTS, type Spot } from "./watermark-plan";

/** Says a place in words. */
const nameOf = (spot: Spot): string =>
  spot === "middle"
    ? "Middle"
    : spot[0].toUpperCase() + spot.slice(1).replace("-", " ");

/** Nine places on a picture to choose from. */
export const SpotGrid = ({
  label,
  value,
  onChange,
}: {
  label: string;
  /** The place in use, if it is one of these. */
  value?: Spot;
  onChange: (spot: Spot) => void;
}) => (
  <div role="group" aria-label={label} className="space-y-1.5 text-sm">
    <span aria-hidden="true" className="font-medium">
      {label}
    </span>
    <div className="grid w-fit grid-cols-3 gap-0.5 rounded-md border border-border-strong bg-surface p-1">
      {SPOTS.map((spot) => (
        <button
          key={spot}
          type="button"
          aria-label={nameOf(spot)}
          aria-pressed={spot === value}
          title={nameOf(spot)}
          onClick={() => onChange(spot)}
          className={cn(
            "flex h-7 w-9 cursor-pointer items-center justify-center rounded",
            spot === value ? "bg-accent-soft" : "hover:bg-surface-muted",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2.5 rounded-full",
              spot === value ? "bg-accent" : "bg-border-strong",
            )}
          />
        </button>
      ))}
    </div>
  </div>
);
