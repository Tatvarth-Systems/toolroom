"use client";

import { useId } from "react";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { readNumber } from "@/lib/money";

export type TermUnit = "years" | "months" | "days";
export type Term = { text: string; unit: TermUnit };

/** Writes a number of months as 2 years 4 months. */
export const describeMonths = (months: number): string => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [
    years && `${years} ${years === 1 ? "year" : "years"}`,
    rest && `${rest} ${rest === 1 ? "month" : "months"}`,
  ].filter(Boolean);
  return parts.join(" ") || "0 months";
};

/** Reads a typed term as whole months, or says why it can't be used. */
export const readMonths = (
  { text, unit }: Term,
  maxMonths: number,
): { months?: number; error?: string } => {
  const perUnit = unit === "years" ? 12 : 1;
  const { value, error } = readNumber(text, {
    exclusiveMin: true,
    max: maxMonths / perUnit,
    integer: unit === "months",
  });
  if (value === undefined) return { error };
  const months = Math.round(value * perUnit);
  return months ? { months } : { error: "Must be at least 1 month" };
};

/** A length of time with its unit, such as 20 years. */
export const TermField = ({
  label,
  value,
  onChange,
  units = ["years", "months"],
  error,
  hint,
}: {
  label: string;
  value: Term;
  onChange: (value: Term) => void;
  units?: readonly TermUnit[];
  error?: string;
  hint?: string;
}) => {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="flex gap-2">
        <Input
          id={id}
          value={value.text}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          onChange={(event) => onChange({ ...value, text: event.target.value })}
          className="min-w-0 flex-1 tabular-nums"
        />
        <Select
          aria-label={`${label} in`}
          value={value.unit}
          onChange={(event) =>
            onChange({ ...value, unit: event.target.value as TermUnit })
          }
          className="h-10"
        >
          {units.map((unit) => (
            <option key={unit} value={unit}>
              {unit[0].toUpperCase() + unit.slice(1)}
            </option>
          ))}
        </Select>
      </div>
    </Field>
  );
};
