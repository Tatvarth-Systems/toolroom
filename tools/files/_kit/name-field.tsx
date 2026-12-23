"use client";

import { useId } from "react";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Asks for the name of the new file and shows its ending. */
export const NameField = ({
  label = "Name of the ZIP",
  ending = ".zip",
  value,
  placeholder,
  onChange,
}: {
  label?: string;
  ending?: string;
  value: string;
  /** The name that is used while the box is empty. */
  placeholder: string;
  onChange: (value: string) => void;
}) => {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <div className="relative">
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          className="pr-20"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted"
        >
          {ending}
        </span>
      </div>
    </Field>
  );
};
