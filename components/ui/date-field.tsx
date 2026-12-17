"use client";

import { useId, type ReactNode } from "react";

import { Field } from "./field";
import { Input } from "./input";

/** Renders a labelled date picker; the value is YYYY-MM-DD, or blank. */
export const DateField = ({
  label,
  value,
  onChange,
  hint,
  error,
}: {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  error?: string;
}) => {
  const id = useId();

  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-message` : undefined}
        className="tabular-nums"
      />
    </Field>
  );
};
