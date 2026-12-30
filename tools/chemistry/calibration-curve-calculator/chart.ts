import { formatTick, rangeTicks } from "@/tools/data/csv-chart-maker/logic";
import {
  INK,
  LINE,
  lineAt,
  makeDrawing,
  MUTED,
  textAt,
  type Drawing,
} from "@/tools/office/_kit/draw";

import type { Line, Point } from "./logic";

const WIDTH = 720;
const HEIGHT = 460;
const [LEFT, RIGHT, TOP, BOTTOM] = [78, 24, 46, 62];
const STANDARD = "#2563eb";
const UNKNOWN = "#ea580c";

/** Draws the standards, the fitted line and the unknowns as a picture for a report. */
export const drawCurve = ({
  points,
  line,
  unknowns,
  equation,
  xTitle,
  yTitle,
}: {
  points: readonly Point[];
  line: Line;
  unknowns: readonly Point[];
  equation: string;
  xTitle: string;
  yTitle: string;
}): Drawing => {
  const all = [...points, ...unknowns];
  /** Finds the ticks of one axis, starting at zero when the figures come close to it. */
  const ticksOf = (values: number[]): number[] => {
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const from = low > 0 && low < high * 0.4 ? 0 : low;
    return rangeTicks(from, high).filter((tick) => from !== 0 || tick >= 0);
  };
  const xs = ticksOf(all.map(({ x }) => x));
  const ends = [Math.max(line.range[0], xs[0]), line.range[1]];
  const ys = ticksOf([
    ...all.map(({ y }) => y),
    ...ends.map((x) => line.intercept + line.slope * x),
  ]);
  const [x0, x1, y0, y1] = [xs[0], xs[xs.length - 1], ys[0], ys[ys.length - 1]];
  /** Places a concentration on the picture. */
  const px = (x: number) =>
    LEFT + ((x - x0) / (x1 - x0)) * (WIDTH - LEFT - RIGHT);
  /** Places a signal on the picture. */
  const py = (y: number) =>
    HEIGHT - BOTTOM - ((y - y0) / (y1 - y0)) * (HEIGHT - TOP - BOTTOM);
  /** Writes a tick, with the small steps that the shared format would round away. */
  const label = (value: number, step: number) =>
    step < 0.01
      ? String(Number(value.toPrecision(4)))
      : formatTick(value, Math.abs(value) >= 10_000);
  /** Draws a dot. */
  const dot = ({ x, y }: Point, color: string) =>
    `<circle cx="${px(x).toFixed(1)}" cy="${py(y).toFixed(1)}" r="5" fill="${color}" stroke="#fff" stroke-width="1.5"/>`;
  const middle = (TOP + HEIGHT - BOTTOM) / 2;
  return makeDrawing(
    [
      ...ys.flatMap((tick) => [
        lineAt(LEFT, py(tick), WIDTH - RIGHT, py(tick)),
        textAt(label(tick, ys[1] - ys[0]), LEFT - 10, py(tick) + 4, {
          color: MUTED,
          anchor: "end",
        }),
      ]),
      ...xs.flatMap((tick) => [
        lineAt(px(tick), HEIGHT - BOTTOM, px(tick), HEIGHT - BOTTOM + 5, MUTED),
        textAt(label(tick, xs[1] - xs[0]), px(tick), HEIGHT - BOTTOM + 21, {
          color: MUTED,
          anchor: "middle",
        }),
      ]),
      lineAt(LEFT, HEIGHT - BOTTOM, WIDTH - RIGHT, HEIGHT - BOTTOM, MUTED),
      lineAt(
        px(ends[0]),
        py(line.intercept + line.slope * ends[0]),
        px(ends[1]),
        py(line.intercept + line.slope * ends[1]),
        STANDARD,
        'stroke-width="2"',
      ),
      ...points.map((point) => dot(point, STANDARD)),
      ...unknowns.map((point) => dot(point, UNKNOWN)),
      textAt(equation, LEFT, 26, { size: 14, color: INK, bold: true }),
      ...(unknowns.length
        ? [
            `<circle cx="${WIDTH - RIGHT - 74}" cy="21" r="5" fill="${UNKNOWN}"/>`,
            textAt("Samples", WIDTH - RIGHT, 26, { size: 13, anchor: "end" }),
          ]
        : []),
      textAt(xTitle, (LEFT + WIDTH - RIGHT) / 2, HEIGHT - 14, {
        size: 13,
        anchor: "middle",
      }),
      `<g transform="rotate(-90 18 ${middle})">${textAt(yTitle, 18, middle, { size: 13, anchor: "middle" })}</g>`,
      lineAt(LEFT, TOP, LEFT, HEIGHT - BOTTOM, LINE),
    ],
    WIDTH,
    HEIGHT,
  );
};
