"use client";

import { useState } from "react";
import { Bold, Italic } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InlineSelect } from "@/tools/data/_table/controls";

import { ColorChoice } from "./color-choice";
import { FONTS } from "./fonts";
import type { Look } from "./marks";

type TextFont = (typeof FONTS)[number]["value"];

/** Box for a number with its unit, which keeps what is typed until it is a number that fits. */
export const InlineNumber = ({
  label,
  value,
  unit,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  unit?: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) => {
  const [draft, setDraft] = useState<string>();
  /** Reads a number, or gives undefined when it is none or out of range. */
  const read = (text: string) => {
    const number = Number(text.replace(",", ".") || NaN);
    return number >= min && number <= max ? number : undefined;
  };
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted">{label}</span>
      <input
        inputMode="decimal"
        value={draft ?? String(Math.round(value * 10) / 10)}
        aria-invalid={draft !== undefined && read(draft) === undefined}
        title={`From ${min} to ${max}`}
        onChange={(event) => {
          setDraft(event.target.value);
          const number = read(event.target.value);
          if (number !== undefined) onChange(number);
        }}
        onBlur={() => setDraft(undefined)}
        className="h-9 w-14 rounded-md border border-border-strong bg-surface px-2 text-sm tabular-nums aria-invalid:border-danger"
      />
      {unit && <span className="text-muted">{unit}</span>}
    </label>
  );
};

/** Button that stays pressed, such as Bold. */
export const Toggle = ({
  label,
  isOn,
  onChange,
  children,
}: {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  children: React.ReactNode;
}) => (
  <Button
    variant={isOn ? "secondary" : "ghost"}
    size="icon"
    aria-label={label}
    aria-pressed={isOn}
    title={label}
    onClick={() => onChange(!isOn)}
    className={isOn ? "border-accent bg-accent-soft text-foreground" : ""}
  >
    {children}
  </Button>
);

/** Font, size, bold, italic and color of text, for an option bar. */
export const LookFields = ({
  look,
  onChange,
  withSize = true,
}: {
  look: Look;
  onChange: (change: Partial<Look>) => void;
  /** Turn off when the size is set in another way. */
  withSize?: boolean;
}) => (
  <>
    {FONTS.some(({ value }) => value === look.font) && (
      <InlineSelect<TextFont>
        label="Font"
        value={look.font as TextFont}
        options={FONTS}
        onChange={(font) => onChange({ font })}
      />
    )}
    {withSize && (
      <InlineNumber
        label="Size"
        value={look.size}
        unit="pt"
        min={4}
        max={200}
        onChange={(size) => onChange({ size })}
      />
    )}
    {FONTS.some(({ value }) => value === look.font) && (
      <span className="flex gap-1">
        <Toggle
          label="Bold"
          isOn={Boolean(look.bold)}
          onChange={(bold) => onChange({ bold })}
        >
          <Bold aria-hidden="true" />
        </Toggle>
        <Toggle
          label="Italic"
          isOn={Boolean(look.italic)}
          onChange={(italic) => onChange({ italic })}
        >
          <Italic aria-hidden="true" />
        </Toggle>
      </span>
    )}
    <ColorChoice
      label="Color"
      value={look.color}
      onChange={(color) => onChange({ color })}
    />
  </>
);
