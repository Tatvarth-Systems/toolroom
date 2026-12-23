import { clamp, round } from "@/lib/color";

import {
  clampValue,
  writeLength,
  type Fluid,
  type FluidFormat,
} from "../_kit/fluid";

export const RATIOS = [
  { value: 1.067, label: "Minor second" },
  { value: 1.125, label: "Major second" },
  { value: 1.2, label: "Minor third" },
  { value: 1.25, label: "Major third" },
  { value: 1.333, label: "Perfect fourth" },
  { value: 1.414, label: "Augmented fourth" },
  { value: 1.5, label: "Perfect fifth" },
  { value: 1.618, label: "Golden ratio" },
] as const;

/** Screen widths between which sizes grow from the phone scale to the desktop scale. */
export const SCREENS = { minScreen: 360, maxScreen: 1280 };

export type ScaleSettings = {
  base: number;
  ratio: number;
  up: number;
  down: number;
  /** Rounds sizes to whole pixels. */
  whole: boolean;
  /** Smaller scale for phones, if there is one. */
  phone?: { base: number; ratio: number };
};

export type Step = {
  name: string;
  /** Distance from the body text: 0 is the body itself. */
  index: number;
  /** Size in pixels on a wide screen. */
  size: number;
  /** Size in pixels on a phone. */
  phone: number;
  lineHeight: number;
};

/** Names a step the way Tailwind does: sm, base, lg, xl, 2xl. */
export const stepName = (index: number): string => {
  if (index === 0) return "base";
  if (index === 1) return "lg";
  if (index === 2) return "xl";
  if (index > 2) return `${index - 1}xl`;
  return index === -1 ? "sm" : index === -2 ? "xs" : `${-index - 1}xs`;
};

/** Suggests a line height: roomy for small text, tight for large text. */
export const lineHeightFor = (size: number): number =>
  round(clamp(1.6 - 0.3 * Math.log2(size / 16), 1.1, 1.7), 2);

/** Works out every size of the scale, largest first. */
export const buildScale = ({
  base,
  ratio,
  up,
  down,
  whole,
  phone,
}: ScaleSettings): Step[] => {
  /** Returns one size of a scale. */
  const sizeOf = (start: number, factor: number, index: number): number =>
    round(start * factor ** index, whole ? 0 : 2);
  return Array.from({ length: up + down + 1 }, (_, position) => {
    const index = up - position;
    const size = sizeOf(base, ratio, index);
    return {
      name: stepName(index),
      index,
      size,
      // Small text shrinks by the same steps everywhere. A calmer ratio is only for headings.
      phone: phone
        ? sizeOf(phone.base, index > 0 ? phone.ratio : ratio, index)
        : size,
      lineHeight: lineHeightFor(size),
    };
  });
};

/** Writes the size of a step as CSS. */
export const stepValue = (
  { size, phone }: Step,
  format: Pick<FluidFormat, "unit">,
): string => {
  const fluid: Fluid = { minSize: phone, maxSize: size, ...SCREENS };
  const full: FluidFormat = { ...format, follows: "vw", root: 16 };
  return phone === size ? writeLength(size, full) : clampValue(fluid, full);
};

export const FORMATS = [
  { value: "css", label: "CSS variables" },
  { value: "tailwind", label: "Tailwind CSS 4" },
  { value: "scss", label: "Sass" },
  { value: "json", label: "JSON" },
] as const;

export type Format = (typeof FORMATS)[number]["value"];

/** Writes the scale as code, smallest size first. */
export const exportScale = (
  steps: readonly Step[],
  format: Format,
  unit: FluidFormat["unit"],
): string => {
  const rows = steps.toReversed().map((step) => ({
    ...step,
    value: stepValue(step, { unit }),
  }));
  switch (format) {
    case "css":
      return `:root {\n${rows
        .flatMap(({ name, value, lineHeight }) => [
          `  --text-${name}: ${value};`,
          `  --leading-${name}: ${lineHeight};`,
        ])
        .join("\n")}\n}`;
    case "tailwind":
      return `@theme {\n${rows
        .flatMap(({ name, value, lineHeight }) => [
          `  --text-${name}: ${value};`,
          `  --text-${name}--line-height: ${lineHeight};`,
        ])
        .join("\n")}\n}`;
    case "scss":
      return `$text: (\n${rows
        .map(({ name, value }) => `  "${name}": ${value},`)
        .join("\n")}\n);`;
    case "json":
      return JSON.stringify(
        Object.fromEntries(
          rows.map(({ name, value, lineHeight }) => [
            name,
            { fontSize: value, lineHeight },
          ]),
        ),
        null,
        2,
      );
  }
};
