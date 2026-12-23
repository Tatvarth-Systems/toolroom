"use client";

import { cn } from "@/lib/utils";

/** Colors of ink that print well. */
export const INKS = [
  { value: "#000000", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#dc2626", label: "Red" },
  { value: "#6b7280", label: "Gray" },
] as const;

/** Row of colors to pick from, with the device's own picker at the end. */
export const ColorChoice = ({
  label,
  value,
  onChange,
  colors = INKS,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  colors?: readonly { value: string; label: string }[];
}) => {
  const isOwn = !colors.some((color) => color.value === value);
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center gap-1.5 text-sm"
    >
      <span aria-hidden="true" className="mr-0.5 text-muted">
        {label}
      </span>
      {colors.map((color) => (
        <button
          key={color.value}
          type="button"
          aria-label={color.label}
          aria-pressed={color.value === value}
          title={color.label}
          onClick={() => onChange(color.value)}
          className={cn(
            "size-7 cursor-pointer rounded-full border-2 border-surface ring-1 ring-border-strong",
            color.value === value && "ring-2 ring-accent",
          )}
          style={{ backgroundColor: color.value }}
        />
      ))}
      <input
        type="color"
        value={value}
        aria-label={`${label}: another color`}
        title="Another color"
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-7 w-9 cursor-pointer rounded-md border border-border-strong bg-surface p-0.5",
          isOwn && "border-accent ring-1 ring-accent",
        )}
      />
    </div>
  );
};
