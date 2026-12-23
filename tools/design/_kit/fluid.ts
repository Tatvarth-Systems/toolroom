import { clamp, round } from "@/lib/color";

/** A size that grows between two screen widths. All figures are in pixels. */
export type Fluid = {
  minSize: number;
  maxSize: number;
  minScreen: number;
  maxScreen: number;
};

export type FluidFormat = {
  unit: "rem" | "px";
  /** What the size follows: the screen, or the container around the element. */
  follows: "vw" | "cqi";
  /** Pixels in one rem. */
  root: number;
};

/** Returns the size in pixels at a screen width. */
export const sizeAt = (
  { minSize, maxSize, minScreen, maxScreen }: Fluid,
  screen: number,
): number =>
  minSize +
  (maxSize - minSize) * clamp((screen - minScreen) / (maxScreen - minScreen));

/** Writes a length in rem or px. */
export const writeLength = (
  pixels: number,
  { unit, root }: Pick<FluidFormat, "unit" | "root">,
): string => {
  const value = round(unit === "rem" ? pixels / root : pixels, 4);
  return value ? `${value}${unit}` : "0";
};

/** Writes the size as a CSS clamp(), or as a plain length when it never changes. */
export const clampValue = (fluid: Fluid, format: FluidFormat): string => {
  const { minSize, maxSize, minScreen, maxScreen } = fluid;
  if (minSize === maxSize) return writeLength(minSize, format);
  const slope = (maxSize - minSize) / (maxScreen - minScreen);
  const start = writeLength(minSize - slope * minScreen, format);
  const share = `${round(Math.abs(slope) * 100, 4)}${format.follows}`;
  const middle =
    slope < 0
      ? `${start} - ${share}`
      : start === "0"
        ? share
        : `${start} + ${share}`;
  // clamp() wants the smaller bound first, also for a size that shrinks on wide screens.
  const [low, high] = [minSize, maxSize].sort((a, b) => a - b);
  // A bare 0 is a number, not a length, and makes the whole clamp() invalid.
  const floor = low ? writeLength(low, format) : `0${format.unit}`;
  return `clamp(${floor}, ${middle}, ${writeLength(high, format)})`;
};
