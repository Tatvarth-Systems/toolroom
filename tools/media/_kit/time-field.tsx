"use client";

import { useState } from "react";

import { TextField } from "@/components/ui/text-field";

import { readTime, writeTime } from "./clock";

/** A box for a time such as 1:23.45. It takes effect on Enter or when it is left. */
export const TimeField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (seconds: number) => void;
}) => {
  const [text, setText] = useState<string>();
  const isWrong = text !== undefined && readTime(text) === undefined;

  /** Takes over what was typed. */
  const finish = () => {
    const time = text === undefined ? undefined : readTime(text);
    if (time !== undefined) onChange(time);
    setText(undefined);
  };
  return (
    <div
      className="w-32"
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key === "Enter") finish();
      }}
    >
      <TextField
        label={label}
        value={text ?? writeTime(value, 2)}
        inputMode="text"
        onChange={setText}
        error={isWrong ? "Write it like 1:23.5" : undefined}
      />
    </div>
  );
};
