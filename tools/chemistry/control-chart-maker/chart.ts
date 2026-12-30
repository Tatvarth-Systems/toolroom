import {
  fitText,
  INK,
  LINE,
  lineAt,
  makeDrawing,
  MUTED,
  rectAt,
  roughMeasure,
  textAt,
  type Drawing,
} from "@/tools/office/_kit/draw";

import type { Result, RuleId } from "./logic";

const HEIGHT = 440;
const [LEFT, RIGHT, TOP, BOTTOM] = [92, 92, 48, 64];
const NORMAL = "#2563eb";
const WARNING = "#a16207";
const REJECT = "#dc2626";

/** Draws a Levey-Jennings chart: results in order, with lines at 1, 2 and 3 standard deviations. */
export const drawControlChart = ({
  title,
  results,
  mean,
  deviation,
  broken,
  write,
}: {
  title: string;
  results: readonly Result[];
  mean: number;
  deviation: number;
  broken: readonly (readonly RuleId[])[];
  /** Writes a figure on the axis. */
  write: (value: number) => string;
}): Drawing => {
  // Wider for long lists, but still readable on one sheet of paper.
  const width = Math.min(
    1100,
    Math.max(760, LEFT + RIGHT + results.length * 16),
  );
  const furthest = Math.max(
    ...results.map(({ value }) => Math.abs(value - mean) / deviation),
  );
  // Far results stay on the edge of the picture, so the lines don't get squeezed together.
  const reach = Math.min(Math.max(3.6, furthest + 0.4), 6);
  const step = (width - LEFT - RIGHT) / Math.max(results.length, 1);
  const size = Math.min(1, Math.max(0.5, step / 12));
  /** Places a result by its order. */
  const px = (index: number) => LEFT + step * (index + 0.5);
  /** Places a distance from the mean, in standard deviations. */
  const py = (score: number) =>
    TOP +
    ((reach - Math.max(-reach, Math.min(reach, score))) / (2 * reach)) *
      (HEIGHT - TOP - BOTTOM);
  const points = results.map(({ value }, index) => ({
    x: px(index),
    y: py((value - mean) / deviation),
    rules: broken[index] ?? [],
    isOff: Math.abs(value - mean) > reach * deviation,
    value,
  }));
  const every = Math.ceil(results.length / Math.floor((width - 180) / 70));
  const labelWidth = every * step - 6;
  return makeDrawing(
    [
      rectAt(LEFT, py(2), width - LEFT - RIGHT, py(-2) - py(2), "#f0fdf4"),
      ...[-3, -2, -1, 0, 1, 2, 3].flatMap((score) => {
        const distance = Math.abs(score);
        const color =
          distance === 3
            ? REJECT
            : distance === 2
              ? WARNING
              : distance
                ? LINE
                : MUTED;
        return [
          lineAt(
            LEFT,
            py(score),
            width - RIGHT,
            py(score),
            color,
            distance > 1 ? 'stroke-dasharray="6 4"' : "",
          ),
          textAt(write(mean + score * deviation), LEFT - 8, py(score) + 4, {
            anchor: "end",
            color: MUTED,
          }),
          textAt(
            score ? `${score > 0 ? "+" : "−"}${distance} SD` : "Mean",
            width - RIGHT + 8,
            py(score) + 4,
            { color: MUTED },
          ),
        ];
      }),
      `<polyline points="${points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="none" stroke="${NORMAL}" stroke-width="1.5"/>`,
      ...points.map(({ x, y, rules }) => {
        const isReject = rules.some((rule) => rule !== "1-2s");
        const color = isReject ? REJECT : rules.length ? WARNING : NORMAL;
        // A different shape as well, so the chart also reads in black and white.
        return isReject
          ? `<path d="M${x.toFixed(1)} ${(y - 7 * size).toFixed(1)}l${7 * size} ${7 * size}l${-7 * size} ${7 * size}l${-7 * size} ${-7 * size}z" fill="${color}" stroke="#fff"/>`
          : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4.5 * size}" fill="${color}" stroke="#fff"/>`;
      }),
      // A result beyond the picture sits on its edge, with its figure beside it.
      ...points
        .filter(({ isOff }) => isOff)
        .map(({ x, y, value }) =>
          textAt(write(value), x - 10, y + (value > mean ? 12 : -4), {
            size: 11,
            color: REJECT,
            anchor: "end",
          }),
        ),
      ...results.map(({ label }, index) =>
        index % every
          ? ""
          : textAt(
              fitText(label, labelWidth, 11, roughMeasure),
              px(index),
              HEIGHT - BOTTOM + 22,
              { size: 11, color: MUTED, anchor: "middle" },
            ),
      ),
      textAt(fitText(title, width - 40, 15, roughMeasure, true), LEFT, 26, {
        size: 15,
        color: INK,
        bold: true,
      }),
      `<path d="M${LEFT + 6} ${HEIGHT - 24}l6 6l-6 6l-6 -6z" fill="${REJECT}"/>`,
      textAt("Breaks a rule", LEFT + 18, HEIGHT - 14, {
        size: 11,
        color: MUTED,
      }),
      `<circle cx="${LEFT + 118}" cy="${HEIGHT - 18}" r="4.5" fill="${WARNING}"/>`,
      textAt("Warning only", LEFT + 128, HEIGHT - 14, {
        size: 11,
        color: MUTED,
      }),
    ],
    width,
    HEIGHT,
  );
};
