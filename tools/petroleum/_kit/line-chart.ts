import { formatTick, rangeTicks } from "@/tools/data/csv-chart-maker/logic";
import {
  INK,
  LINE,
  lineAt,
  makeDrawing,
  MUTED,
  roughMeasure,
  textAt,
  type Drawing,
} from "@/tools/office/_kit/draw";

const WIDTH = 720;
const HEIGHT = 440;
const [LEFT, RIGHT, TOP, BOTTOM] = [74, 24, 52, 60];

export type Point = { x: number; y: number };

export type Series = {
  name: string;
  color: string;
  points: readonly Point[];
  /** Draws dots in place of a line. */
  isDots?: boolean;
  isDashed?: boolean;
};

/** Finds ticks for a logarithmic axis: 1, 2 and 5 of each power of ten, or only the powers when there are many. */
export const logTicks = (low: number, high: number): number[] => {
  const [from, to] = [Math.floor(Math.log10(low)), Math.ceil(Math.log10(high))];
  const steps = to - from > 3 ? [1] : [1, 2, 5];
  const all: number[] = [];
  for (let power = from; power <= to; power += 1)
    for (const step of steps)
      if (power < to || step === 1) all.push(step * 10 ** power);
  const first = all.findLastIndex((tick) => tick <= low * 1.0001);
  const last = all.findIndex((tick) => tick >= high * 0.9999);
  return all.slice(Math.max(0, first), last + 1);
};

/** Draws lines and dots over a common axis, with level lines for limits. */
export const drawLines = ({
  series,
  limits = [],
  xTitle,
  yTitle,
  isLog = false,
  isDown = false,
}: {
  series: readonly Series[];
  limits?: readonly { y: number; name: string; color: string }[];
  xTitle: string;
  yTitle: string;
  isLog?: boolean;
  /** Puts the lowest figure at the top, as surveys of pipe potentials do. */
  isDown?: boolean;
}): Drawing => {
  const shown = series.map((one) => ({
    ...one,
    points: isLog ? one.points.filter(({ y }) => y > 0) : one.points,
  }));
  const xs = shown.flatMap(({ points }) => points.map(({ x }) => x));
  const ys = [
    ...shown.flatMap(({ points }) => points.map(({ y }) => y)),
    ...limits.map(({ y }) => y).filter((y) => !isLog || y > 0),
  ];
  /** Finds the smallest and largest of many figures without spreading them into a call. */
  const ends = (values: number[]): [number, number] => [
    values.reduce((a, b) => Math.min(a, b), Infinity),
    values.reduce((a, b) => Math.max(a, b), -Infinity),
  ];
  const [x0, x1] = ends(xs);
  const [low, high] = ends(ys);
  const yTicks = isLog
    ? logTicks(low, high)
    : rangeTicks(low > 0 && low < high * 0.4 ? 0 : low, high);
  const xTicks = rangeTicks(x0, x1).filter(
    (tick) => tick >= x0 - 1e-9 && tick <= x1 + 1e-9,
  );
  const [y0, y1] = [yTicks[0], yTicks[yTicks.length - 1]];
  /** Turns a figure into its place on the axis, straight or by its power of ten. */
  const scale = (y: number) => (isLog ? Math.log10(y) : y);
  /** Places a figure across the picture. */
  const px = (x: number) =>
    LEFT + ((x - x0) / (x1 - x0 || 1)) * (WIDTH - LEFT - RIGHT);
  /** Places a figure up the picture. */
  const py = (y: number) => {
    const share = (scale(y) - scale(y0)) / (scale(y1) - scale(y0) || 1);
    return TOP + (isDown ? share : 1 - share) * (HEIGHT - TOP - BOTTOM);
  };
  let legend = LEFT;
  const middle = (TOP + HEIGHT - BOTTOM) / 2;
  return makeDrawing(
    [
      ...yTicks.flatMap((tick) => [
        lineAt(LEFT, py(tick), WIDTH - RIGHT, py(tick)),
        textAt(
          formatTick(tick, Math.abs(tick) >= 10_000),
          LEFT - 10,
          py(tick) + 4,
          { color: MUTED, anchor: "end" },
        ),
      ]),
      ...xTicks.map((tick) =>
        textAt(formatTick(tick, false), px(tick), HEIGHT - BOTTOM + 20, {
          color: MUTED,
          anchor: "middle",
        }),
      ),
      lineAt(LEFT, TOP, LEFT, HEIGHT - BOTTOM, LINE),
      ...shown.map(({ points, color, isDots, isDashed }) =>
        isDots
          ? points
              .map(
                ({ x, y }) =>
                  `<circle cx="${px(x).toFixed(1)}" cy="${py(y).toFixed(1)}" r="3.5" fill="${color}" stroke="#fff"/>`,
              )
              .join("")
          : `<path d="${points.map(({ x, y }, index) => `${index ? "L" : "M"}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join("")}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"${isDashed ? ' stroke-dasharray="6 5"' : ""}/>`,
      ),
      ...limits.flatMap(({ y, name, color }) =>
        isLog && y <= 0
          ? []
          : [
              lineAt(
                LEFT,
                py(y),
                WIDTH - RIGHT,
                py(y),
                color,
                'stroke-width="1.5" stroke-dasharray="3 3"',
              ),
              textAt(name, WIDTH - RIGHT, py(y) - 6, { color, anchor: "end" }),
            ],
      ),
      ...shown.map(({ name, color, isDots }) => {
        const start = legend;
        legend += 30 + roughMeasure(name, 13) + 18;
        return `${isDots ? `<circle cx="${start + 11}" cy="21" r="4" fill="${color}"/>` : lineAt(start, 21, start + 22, 21, color, 'stroke-width="2.5"')}${textAt(name, start + 30, 26, { size: 13, color: INK })}`;
      }),
      textAt(xTitle, (LEFT + WIDTH - RIGHT) / 2, HEIGHT - 14, {
        size: 13,
        anchor: "middle",
      }),
      `<g transform="rotate(-90 18 ${middle})">${textAt(yTitle, 18, middle, { size: 13, anchor: "middle" })}</g>`,
    ],
    WIDTH,
    HEIGHT,
  );
};
