import { clamp, round } from "@/lib/color";

/** The two handles: x1, y1, x2, y2, as in CSS. */
export type Curve = readonly [number, number, number, number];

/** How far a handle may leave the box upwards and downwards. */
export const REACH = 0.6;

export const CURVES: readonly { name: string; curve: Curve }[] = [
  { name: "ease", curve: [0.25, 0.1, 0.25, 1] },
  { name: "ease-in", curve: [0.42, 0, 1, 1] },
  { name: "ease-out", curve: [0, 0, 0.58, 1] },
  { name: "ease-in-out", curve: [0.42, 0, 0.58, 1] },
  { name: "Quick start", curve: [0.16, 1, 0.3, 1] },
  { name: "Gentle", curve: [0.35, 0, 0.25, 1] },
  { name: "Late rush", curve: [0.7, 0, 0.85, 0.1] },
  { name: "Overshoot", curve: [0.3, 1.5, 0.6, 1] },
  { name: "Wind up", curve: [0.6, -0.35, 0.7, 0.2] },
  { name: "Wind up and overshoot", curve: [0.65, -0.45, 0.3, 1.45] },
];

/** Returns one coordinate of the curve, whose ends are fixed at 0 and 1. */
const along = (a: number, b: number, t: number): number =>
  3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;

/** Returns how much of the movement is done at a point in time, both from 0 to 1. */
export const progressAt = ([x1, y1, x2, y2]: Curve, time: number): number => {
  if (time <= 0) return 0;
  if (time >= 1) return 1;
  let low = 0;
  let high = 1;
  // Time never runs backwards on the curve, so halving always closes in on it.
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (along(x1, x2, middle) < time) low = middle;
    else high = middle;
  }
  return along(y1, y2, (low + high) / 2);
};

/** Returns the smallest and the largest progress, which leave 0 to 1 when a curve overshoots. */
export const extremes = (curve: Curve): { low: number; high: number } => {
  const values = Array.from({ length: 201 }, (_, i) =>
    along(curve[1], curve[3], i / 200),
  );
  return { low: Math.min(...values), high: Math.max(...values) };
};

/** Moves a handle and keeps it where CSS and the drawing allow it. */
export const moveHandle = (
  curve: Curve,
  handle: 0 | 1,
  x: number,
  y: number,
): Curve => {
  const point = [
    round(clamp(x), 2),
    round(clamp(y, -REACH, 1 + REACH), 2),
  ] as const;
  return handle
    ? [curve[0], curve[1], ...point]
    : [...point, curve[2], curve[3]];
};

/** Writes the curve as a CSS value. */
export const curveValue = (curve: Curve): string =>
  `cubic-bezier(${curve.join(", ")})`;

/** Writes the CSS to copy. */
export const curveCss = (curve: Curve, duration: number): string =>
  `transition: transform ${duration}ms ${curveValue(curve)};`;

export const PREFIX = "curve=";

/** Writes the curve for the page address. */
export const writeCurve = (curve: Curve): string =>
  `${PREFIX}${curve.join("_")}`;

/** Reads a curve from the page address, or from pasted CSS. */
export const readCurve = (text: string): Curve | undefined => {
  const numbers = (
    text.startsWith(PREFIX)
      ? text.slice(PREFIX.length).split("_")
      : (text.match(/cubic-bezier\(([^)]*)\)/i)?.[1] ?? text).split(",")
  ).map((part) => (part.trim() ? Number(part) : NaN));
  if (numbers.length !== 4 || numbers.some((value) => !Number.isFinite(value)))
    return undefined;
  const [x1, y1, x2, y2] = numbers;
  if ([x1, x2].some((x) => x < 0 || x > 1)) return undefined;
  if ([y1, y2].some((y) => y < -REACH || y > 1 + REACH)) return undefined;
  return [x1, y1, x2, y2];
};
