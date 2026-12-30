import { parseNumberList } from "@/tools/calculators/_kit/number-list";

export type Point = { x: number; y: number };

export type Weighting = "none" | "x" | "x2";

export type Line = {
  slope: number;
  intercept: number;
  /** Coefficient of determination. */
  r2: number;
  /** Residual standard deviation of the line, also written s(y/x). */
  residual: number;
  slopeError: number;
  /** Missing for a line through zero. */
  interceptError?: number;
  count: number;
  isThroughZero: boolean;
  weighting: Weighting;
  /** Smallest and largest standard. */
  range: [number, number];
  /** Sums that the uncertainty of an unknown needs. */
  meanY: number;
  sumXX: number;
};

export const MOST_POINTS = 200;

/** Reads pairs of concentration and signal, one pair in each line. */
export const readPoints = (
  text: string,
): { points: Point[]; wrong: number[] } => {
  const points: Point[] = [];
  const wrong: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const { values, skipped } = parseNumberList(line);
    if (values.length === 2 && !skipped.length)
      points.push({ x: values[0], y: values[1] });
    // A first line with words is a heading, copied along with the table.
    else if (index > 0 || values.length) wrong.push(index + 1);
  });
  return { points, wrong };
};

/** Gives the weight of a standard in the fit. */
const weightOf = (x: number, weighting: Weighting): number =>
  weighting === "none" ? 1 : weighting === "x" ? 1 / x : 1 / x ** 2;

export type FitProblem = "few" | "same" | "zero" | "flat";

/**
 * Fits a straight line by least squares. Weights 1/x and 1/x² need standards above zero, so they
 * report "zero" when a blank is part of the list.
 */
export const fitLine = (
  points: readonly Point[],
  isThroughZero = false,
  weighting: Weighting = "none",
): { line?: Line; problem?: FitProblem } => {
  const parameters = isThroughZero ? 1 : 2;
  if (points.length < parameters + 1) return { problem: "few" };
  if (weighting !== "none" && points.some(({ x }) => x <= 0))
    return { problem: "zero" };
  const raw = points.map(({ x }) => weightOf(x, weighting));
  const total = raw.reduce((sum, weight) => sum + weight, 0);
  // Scaled so that the weights add up to the number of points.
  const weights = raw.map((weight) => (weight * points.length) / total);
  /** Adds up a quantity over all points with their weights. */
  const sum = (of: (point: Point) => number): number =>
    points.reduce((all, point, index) => all + weights[index] * of(point), 0);
  const count = points.length;
  const meanX = isThroughZero ? 0 : sum(({ x }) => x) / count;
  const meanY = isThroughZero ? 0 : sum(({ y }) => y) / count;
  const sumXX = sum(({ x }) => (x - meanX) ** 2);
  const sumXY = sum(({ x, y }) => (x - meanX) * (y - meanY));
  const sumYY = sum(({ y }) => (y - meanY) ** 2);
  const [low, high] = [
    Math.min(...points.map(({ x }) => x)),
    Math.max(...points.map(({ x }) => x)),
  ];
  if (!(sumXX > 0) || low === high) return { problem: "same" };
  const slope = sumXY / sumXX;
  if (!slope) return { problem: "flat" };
  const intercept = meanY - slope * meanX;
  const left = sum(({ x, y }) => (y - intercept - slope * x) ** 2);
  const residual = Math.sqrt(left / (count - parameters));
  return {
    line: {
      slope,
      intercept,
      r2: sumYY ? 1 - left / sumYY : 1,
      residual,
      slopeError: residual / Math.sqrt(sumXX),
      interceptError: isThroughZero
        ? undefined
        : residual * Math.sqrt(1 / count + meanX ** 2 / sumXX),
      count,
      isThroughZero,
      weighting,
      range: [low, high],
      meanY,
      sumXX,
    },
  };
};

/** Reads a concentration off the line. */
export const concentrationAt = (line: Line, signal: number): number =>
  (signal - line.intercept) / line.slope;

/**
 * Gives the standard deviation of a concentration read off the line, for the mean of `repeats`
 * readings. The usual formula holds for lines without weights only.
 */
export const errorAt = (
  line: Line,
  signal: number,
  repeats = 1,
): number | undefined => {
  if (line.weighting !== "none") return undefined;
  const { slope, residual, count, meanY, sumXX, isThroughZero } = line;
  const spread = isThroughZero
    ? concentrationAt(line, signal) ** 2 / sumXX
    : 1 / count + (signal - meanY) ** 2 / (slope ** 2 * sumXX);
  return (residual / Math.abs(slope)) * Math.sqrt(1 / repeats + spread);
};

/**
 * Detection and quantitation limits from the residual standard deviation and the slope: 3.3σ/S and
 * 10σ/S, as in ICH Q2(R2), section 3.2.3.3, read on 2026-12-30.
 */
export const limitsOf = ({
  residual,
  slope,
  weighting,
}: Line): { detection: number; quantitation: number } | undefined =>
  weighting === "none"
    ? {
        detection: (3.3 * residual) / Math.abs(slope),
        quantitation: (10 * residual) / Math.abs(slope),
      }
    : undefined;
