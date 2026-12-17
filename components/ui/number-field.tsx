"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Field } from "./field";
import { Input } from "./input";

type NumberFieldProps = {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** Shown inside the field before the number, e.g. "₹". */
  prefix?: string;
  /** Shown inside the field after the number, e.g. "%" or "units". */
  suffix?: string;
  hint?: ReactNode;
  error?: string;
  placeholder?: string;
  /** For figures that can be below zero: the decimal keypad on iPhones has no minus key. */
  allowNegative?: boolean;
  className?: string;
};

/**
 * Renders a labelled number input with an optional unit. It is a text input with a
 * decimal keypad, so commas can be typed or pasted and scrolling never changes the value.
 */
export const NumberField = ({
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
  error,
  placeholder,
  allowNegative,
  className,
}: NumberFieldProps) => {
  const id = useId();

  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="relative">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted"
          >
            {prefix}
          </span>
        )}
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          inputMode={allowNegative ? "text" : "decimal"}
          autoComplete="off"
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          className={cn(
            "tabular-nums",
            prefix && (prefix.length > 1 ? "pl-11" : "pl-7"),
            suffix && (suffix.length > 3 ? "pr-16" : "pr-9"),
          )}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted"
          >
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
};
