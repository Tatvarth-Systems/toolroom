"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";

/** Small labelled box for a whole number; it only reports numbers inside the limits, so a half-typed one does no harm. */
export const WholeNumberInput = ({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) => {
  const [text, setText] = useState(String(value));
  const typed = Number(text);
  const valid = /^\d+$/.test(text.trim()) && typed >= min && typed <= max;

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <Input
        inputMode="numeric"
        value={text}
        aria-invalid={!valid}
        title={`${min} to ${max}`}
        className="h-9 w-20 tabular-nums"
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          const number = Number(next);
          if (/^\d+$/.test(next.trim()) && number >= min && number <= max)
            onChange(number);
        }}
        // Leaving a number that is out of range puts back the one in use.
        onBlur={() => !valid && setText(String(value))}
      />
    </label>
  );
};
