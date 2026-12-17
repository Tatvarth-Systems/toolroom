"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

import { Field } from "./field";
import { Input } from "./input";
import { Textarea } from "./textarea";

type TextFieldProps = Pick<
  ComponentProps<"input">,
  "placeholder" | "maxLength" | "inputMode" | "autoCapitalize" | "spellCheck"
> & {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  error?: string;
  className?: string;
  /** Number of lines; more than one gives a box that grows by dragging. */
  rows?: number;
};

/** Renders a labelled text input, or a multi-line box when `rows` is set. */
export const TextField = ({
  label,
  value,
  onChange,
  hint,
  error,
  className,
  rows,
  ...props
}: TextFieldProps) => {
  const id = useId();
  const shared = {
    id,
    value,
    autoComplete: "off",
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? `${id}-message` : undefined,
    ...props,
  };

  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      className={className}
    >
      {rows ? (
        <Textarea
          {...shared}
          rows={rows}
          className="min-h-0"
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input {...shared} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
};
