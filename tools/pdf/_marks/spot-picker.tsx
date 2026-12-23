"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

import { EDGES, SIDES, type Spot } from "./slots";

/** Small page with a place to choose in each corner and at the middle of the top and bottom. */
export const SpotPicker = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Spot;
  onChange: (spot: Spot) => void;
}) => {
  const id = useId();
  return (
    <fieldset className="shrink-0">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex h-36 w-28 flex-col justify-between rounded-md border border-border-strong bg-surface p-1.5">
        {EDGES.map((edge, row) => (
          <div key={edge}>
            <div className="flex justify-between">
              {SIDES.map((side) => {
                const spot: Spot = `${edge}-${side}`;
                return (
                  <label
                    key={side}
                    title={`${edge === "top" ? "Top" : "Bottom"} ${side}`}
                    className={cn(
                      "flex size-8 cursor-pointer items-center justify-center rounded-md has-focus-visible:outline-2 has-focus-visible:outline-ring",
                      spot === value
                        ? "bg-accent-soft"
                        : "hover:bg-surface-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name={id}
                      checked={spot === value}
                      onChange={() => onChange(spot)}
                      aria-label={`${edge === "top" ? "Top" : "Bottom"} ${side}`}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2.5 rounded-full",
                        spot === value ? "bg-accent" : "bg-border-strong",
                      )}
                    />
                  </label>
                );
              })}
            </div>
            {row === 0 && (
              <div aria-hidden="true" className="mt-3 space-y-1.5 px-2">
                {[1, 0.8, 0.95, 0.6].map((width) => (
                  <span
                    key={width}
                    className="block h-0.5 rounded bg-border"
                    style={{ width: `${width * 100}%` }}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
};
