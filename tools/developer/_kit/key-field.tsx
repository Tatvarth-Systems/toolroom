"use client";

import { useId, type ReactNode } from "react";

import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

/** Monospaced box for a secret, key or JSON, with spelling help turned off so browsers don't check it. */
export const KeyField = ({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  rows = 4,
  readOnly = false,
}: {
  label: ReactNode;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  hint?: ReactNode;
  error?: string;
  rows?: number;
  readOnly?: boolean;
}) => {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        readOnly={readOnly}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-message` : undefined}
        className="min-h-0 font-mono text-[13px] leading-5"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
      />
    </Field>
  );
};
