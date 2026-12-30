import { litresAt, type Tank } from "../_kit/tank-shapes";

export const MOST_LINES = 2500;

export type Line = { dip: number; litres: number };

/** Builds the lines of a chart. The height is in m and the step in mm. */
export const buildChart = (
  tank: Tank,
  height: number,
  step: number,
): Line[] => {
  const whole = Math.round(height * 1e6) / 1000;
  const count = Math.floor(whole / step + 1e-9);
  if (count > MOST_LINES) return [];
  const lines = Array.from({ length: count + 1 }, (_, index) => ({
    dip: index * step,
    litres: litresAt(tank, (index * step) / 1000),
  }));
  if (whole - count * step > 1e-6)
    lines.push({ dip: whole, litres: litresAt(tank, height) });
  return lines;
};
