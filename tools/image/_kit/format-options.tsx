"use client";

import { InlineSelect } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import type { FormatChoice } from "./formats";

const FORMATS = [
  { value: "same", label: "Same as before" },
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WebP" },
  { value: "avif", label: "AVIF (slow)" },
] as const satisfies readonly { value: FormatChoice; label: string }[];

/** Chooses the file format to save in. */
export const FormatSelect = ({
  value,
  onChange,
  without = [],
}: {
  value: FormatChoice;
  onChange: (value: FormatChoice) => void;
  /** Formats that make no sense for a tool. */
  without?: readonly FormatChoice[];
}) => (
  <InlineSelect
    label="Save as"
    value={value}
    options={FORMATS.filter((option) => !without.includes(option.value))}
    onChange={onChange}
  />
);

/** Slider for the quality of the new file. */
export const QualitySlider = ({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) => (
  <Slider
    label="Quality"
    value={value}
    min={10}
    max={100}
    onChange={onChange}
  />
);
