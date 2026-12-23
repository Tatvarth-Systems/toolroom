import type { Resize } from "../_kit/size-plan";
import { readDecimal, readWhole } from "../_kit/whole-number";

export type Mode = "pixels" | "percent" | "print";
export type Unit = "cm" | "mm" | "in";
export type Fit = "inside" | "fill" | "pad" | "stretch";

export type Settings = {
  mode: Mode;
  width: string;
  height: string;
  percent: string;
  unit: Unit;
  dpi: string;
  fit: Fit;
  enlarge: boolean;
};

const PER_INCH: Record<Unit, number> = { cm: 2.54, mm: 25.4, in: 1 };
const LONGEST = 16_000;

export type Order = {
  resize?: Resize;
  dpi?: number;
  /** Problems by field. */
  errors: { width?: string; height?: string; percent?: string; dpi?: string };
};

/** Turns a printed length into pixels. */
export const toPixels = (length: number, unit: Unit, dpi: number): number =>
  Math.max(1, Math.round((length / PER_INCH[unit]) * dpi));

/** Reads the form. Without a size there is no order yet. */
export const readOrder = (settings: Settings): Order => {
  const { mode, unit, fit, enlarge } = settings;
  if (mode === "percent") {
    const { value, error } = readDecimal(settings.percent, 1, 1000);
    return {
      errors: { percent: error },
      ...(value && { resize: { by: "percent", percent: value } }),
    };
  }
  if (mode === "pixels") {
    const width = readWhole(settings.width, 1, LONGEST);
    const height = readWhole(settings.height, 1, LONGEST);
    const errors = { width: width.error, height: height.error };
    if (width.error || height.error || !(width.value || height.value))
      return { errors };
    return {
      errors,
      resize: {
        by: "box",
        width: width.value,
        height: height.value,
        fit,
        enlarge,
      },
    };
  }
  const dpi = readWhole(settings.dpi, 30, 1200);
  const longest = Math.floor((LONGEST / (dpi.value ?? 300)) * PER_INCH[unit]);
  const width = readDecimal(settings.width, 0.1, longest);
  const height = readDecimal(settings.height, 0.1, longest);
  const errors = {
    width: width.error,
    height: height.error,
    dpi: dpi.error ?? (dpi.value ? undefined : "Enter the dots per inch."),
  };
  if (Object.values(errors).some(Boolean) || !(width.value || height.value))
    return { errors };
  return {
    errors,
    dpi: dpi.value,
    resize: {
      by: "box",
      width: width.value && toPixels(width.value, unit, dpi.value!),
      height: height.value && toPixels(height.value, unit, dpi.value!),
      fit,
      // A print size is a promise about paper, so small pictures have to grow to reach it.
      enlarge: true,
    },
  };
};
