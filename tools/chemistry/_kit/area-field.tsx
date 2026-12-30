"use client";

import { TextField } from "@/components/ui/text-field";
import { parseNumberList } from "@/tools/calculators/_kit/number-list";

/** Reads a line of repeated peak areas; the message says what to fix. */
export const readAreas = (
  text: string,
): { areas: number[]; error?: string } => {
  const { values, skipped } = parseNumberList(text);
  if (skipped.length)
    return { areas: [], error: `${skipped[0]} isn't a number` };
  if (values.some((value) => value <= 0))
    return { areas: [], error: "Areas must be more than 0" };
  return { areas: values };
};

/** One line for the peak areas of repeated injections. */
export const AreaField = ({
  label,
  value,
  onChange,
  error,
  hint = "One for each injection, with spaces between them",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
}) => (
  <TextField
    label={label}
    value={value}
    onChange={onChange}
    error={error}
    hint={hint}
  />
);
