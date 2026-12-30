import { H, L } from "./table";

/** The method doesn't cover thinner oils, in mm²/s at 100°C. */
export const LEAST = 2;

/** Reads L and H for a viscosity at 100°C, between two lines of the table or from the equations above 70. */
export const referenceOils = (at100: number): { l: number; h: number } => {
  if (at100 > 70)
    return {
      l: 0.8353 * at100 ** 2 + 14.67 * at100 - 216,
      h: 0.1684 * at100 ** 2 + 11.85 * at100 - 97,
    };
  const [start, step, first] =
    at100 <= 20 ? [2, 0.1, 0] : at100 <= 30 ? [20, 0.2, 180] : [30, 0.5, 230];
  const place = first + (at100 - start) / step;
  const line = Math.min(Math.floor(place + 1e-9), L.length - 2);
  /** Reads one column between two lines. */
  const between = (column: readonly number[]): number =>
    column[line] + (column[line + 1] - column[line]) * (place - line);
  return { l: between(L), h: between(H) };
};

export type ViscosityIndex = {
  procedure: "A" | "B";
  l: number;
  h: number;
  /** The exponent of procedure B. */
  n?: number;
  exact: number;
  index: number;
};

/** Rounds to a whole number and sends an exact half to the even one, as the method asks. */
export const roundToEven = (value: number): number => {
  const down = Math.floor(value);
  const rest = value - down;
  if (Math.abs(rest - 0.5) < 1e-9) return down % 2 ? down + 1 : down;
  return Math.round(value);
};

/** Works out the viscosity index from the viscosities at 40 and 100°C, by procedure A up to 100 and B above. */
export const viscosityIndex = (at40: number, at100: number): ViscosityIndex => {
  const { l, h } = referenceOils(at100);
  if (at40 >= h) {
    const exact = (100 * (l - at40)) / (l - h);
    return { procedure: "A", l, h, exact, index: roundToEven(exact) };
  }
  const n = Math.log10(h / at40) / Math.log10(at100);
  const exact = (10 ** n - 1) / 0.00715 + 100;
  return { procedure: "B", l, h, n, exact, index: roundToEven(exact) };
};

/** Works out the kinematic viscosity in mm²/s from the tube constant and the seconds. */
export const kinematic = (constant: number, seconds: number): number =>
  constant * seconds;
