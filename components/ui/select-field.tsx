"use client";

import { useId, type ReactNode } from "react";

import { Field } from "./field";
import { Select } from "./select";

/** Renders a labelled dropdown that fills the width it is given. */
export const SelectField = ({
  label,
  value,
  onChange,
  options,
  hint,
  disabled,
  className,
}: {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
}) => {
  const id = useId();

  return (
    <Field id={id} label={label} hint={hint} className={className}>
      <Select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={hint ? `${id}-message` : undefined}
        className="h-10 w-full"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </Field>
  );
};
