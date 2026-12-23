"use client";

import { useId, useState } from "react";

import { parseColor, toHex } from "@/lib/color";
import { cn } from "@/lib/utils";

import { Input } from "./input";

/** A swatch that opens the device's color picker, next to a box that takes any CSS color. Gives back six-digit HEX. */
export const ColorField = ({
  label,
  value,
  onChange,
  hideLabel,
  className,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  /** Keeps the label for screen readers only, for rows that explain themselves. */
  hideLabel?: boolean;
  className?: string;
}) => {
  const id = useId();
  // What is being typed, kept until the box loses focus so half a color isn't overwritten.
  const [draft, setDraft] = useState<string>();
  const invalid = draft !== undefined && !parseColor(draft);

  /** Passes on typed text as soon as it is a color. */
  const type = (text: string) => {
    setDraft(text);
    const color = parseColor(text);
    if (color) onChange(toHex({ ...color, alpha: 1 }));
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={id}
        className={cn("block text-sm font-medium", hideLabel && "sr-only")}
      >
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => {
            setDraft(undefined);
            onChange(event.target.value);
          }}
          aria-label={`${label}: open the color picker`}
          className="size-10 shrink-0 cursor-pointer rounded-md border border-border bg-surface p-1"
        />
        <Input
          id={id}
          value={draft ?? value}
          onChange={(event) => type(event.target.value)}
          onBlur={() => setDraft(undefined)}
          aria-invalid={invalid}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="min-w-0 font-mono"
        />
      </div>
    </div>
  );
};
