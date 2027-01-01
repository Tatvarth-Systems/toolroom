export const SCENES = [
  {
    id: "white",
    name: "White",
    look: "Look for dark dots, dust and yellow or blue patches.",
  },
  {
    id: "black",
    name: "Black",
    look: "Look for bright dots. In a dark room, light at the edges is backlight bleed.",
  },
  { id: "red", name: "Red", look: "Look for dots of another color." },
  { id: "green", name: "Green", look: "Look for dots of another color." },
  { id: "blue", name: "Blue", look: "Look for dots of another color." },
  {
    id: "gray",
    name: "Gray",
    look: "Look for stripes, clouds and shadows of old pictures.",
  },
  {
    id: "gradient",
    name: "Gradient",
    look: "The steps should be smooth, without hard bands or color.",
  },
  {
    id: "checker",
    name: "Single dots",
    look: "Should look like an even gray. Waves mean the screen isn't at its own resolution.",
  },
  {
    id: "grid",
    name: "Grid",
    look: "All lines should be straight, evenly sharp and complete at the edges.",
  },
  {
    id: "text",
    name: "Text",
    look: "Black letters shouldn't have colored edges or a shadow.",
  },
  {
    id: "motion",
    name: "Motion",
    look: "Follow the blocks with your eyes. A long tail behind them is ghosting.",
  },
] as const;
export type Scene = (typeof SCENES)[number]["id"];

/** Moves on by some steps and starts over at the end. */
export const stepScene = (index: number, by: number): number =>
  (index + by + SCENES.length) % SCENES.length;

const USUAL_RATES = [
  30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 170, 175, 180, 200, 240, 280,
  300, 360, 480, 500,
];

/** Works out the refresh rate from the times of the frames; undefined with too few frames. */
export const refreshRate = (times: readonly number[]): number | undefined => {
  const gaps = times
    .slice(1)
    .map((time, index) => time - times[index])
    .filter((gap) => gap > 0)
    .sort((a, b) => a - b);
  if (gaps.length < 30) return undefined;
  const middle = gaps[Math.floor(gaps.length / 2)];
  // The mean, as Safari rounds times to whole milliseconds. Skipped frames would spoil it.
  const usualGaps = gaps.filter(
    (gap) => gap > middle * 0.5 && gap < middle * 1.5,
  );
  const rate =
    (1000 * usualGaps.length) / usualGaps.reduce((sum, gap) => sum + gap, 0);
  const nearest = USUAL_RATES.reduce((best, usual) =>
    Math.abs(usual - rate) < Math.abs(best - rate) ? usual : best,
  );
  return Math.abs(rate - nearest) / nearest < 0.02 ? nearest : Math.round(rate);
};

/** Smallest side of a field of the touch test in pixels, about the width of a fingertip. */
const FIELD = 44;

/** Splits a screen into fields for the touch test. */
export const touchFields = (width: number, height: number) => ({
  columns: Math.max(1, Math.floor(width / FIELD)),
  rows: Math.max(1, Math.floor(height / FIELD)),
});

/** Finds the fields between two points, so that a quick swipe leaves none out. */
export const fieldsBetween = (
  from: readonly [number, number],
  to: readonly [number, number],
  { width, height }: { width: number; height: number },
): number[] => {
  const { columns, rows } = touchFields(width, height);
  const steps = Math.max(
    1,
    Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / (FIELD / 4)),
  );
  const found = new Set<number>();
  for (let step = 0; step <= steps; step += 1) {
    const [x, y] = [0, 1].map(
      (side) => from[side] + ((to[side] - from[side]) * step) / steps,
    );
    const column = Math.floor((x / width) * columns);
    const row = Math.floor((y / height) * rows);
    if (column >= 0 && column < columns && row >= 0 && row < rows)
      found.add(row * columns + column);
  }
  return [...found];
};
