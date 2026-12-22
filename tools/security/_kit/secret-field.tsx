"use client";

import { useId, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Text box for a password or PIN, hidden until the visitor asks to see it. Password managers are told to leave it alone. */
export const SecretField = ({
  label,
  value,
  onChange,
  hint,
  error,
  placeholder,
  numeric = false,
  onShown,
}: {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  error?: string;
  placeholder?: string;
  /** Shows the number keypad on phones. */
  numeric?: boolean;
  /** Told when the text is shown or hidden, for pages that repeat parts of it. */
  onShown?: (shown: boolean) => void;
}) => {
  const id = useId();
  const [shown, setShown] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className="flex gap-2">
        <Input
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore=""
          data-lpignore="true"
          data-bwignore=""
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          className="font-mono"
        />
        <Button
          variant="secondary"
          size="icon"
          className="size-10"
          aria-label={shown ? "Hide" : "Show"}
          aria-pressed={shown}
          onClick={() => {
            setShown(!shown);
            onShown?.(!shown);
          }}
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </div>
    </Field>
  );
};
