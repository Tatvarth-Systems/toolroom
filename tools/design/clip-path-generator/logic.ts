import { clamp, round } from "@/lib/color";

/** A corner in percent of the box, from its top left. */
export type Corner = { x: number; y: number };

export type Clip =
  | { kind: "polygon"; corners: readonly Corner[] }
  | { kind: "circle"; x: number; y: number; radius: number }
  | { kind: "ellipse"; x: number; y: number; across: number; down: number };

export const MIN_CORNERS = 3;
export const MAX_CORNERS = 24;

/** Turns pairs of numbers into corners. */
const corners = (...pairs: readonly [number, number][]): Corner[] =>
  pairs.map(([x, y]) => ({ x, y }));

/** Places points evenly on a circle, starting at the top. With an inner share, every second one moves towards the middle. */
const ring = (count: number, inner = 1): Corner[] =>
  Array.from({ length: count }, (_, index) => {
    const turn = (index / count) * 2 * Math.PI - Math.PI / 2;
    const reach = index % 2 ? 50 * inner : 50;
    return {
      x: round(50 + Math.cos(turn) * reach, 1),
      y: round(50 + Math.sin(turn) * reach, 1),
    };
  });

export const SHAPES: readonly { name: string; corners: readonly Corner[] }[] = [
  { name: "Triangle up", corners: corners([50, 0], [100, 100], [0, 100]) },
  { name: "Triangle down", corners: corners([0, 0], [100, 0], [50, 100]) },
  { name: "Triangle right", corners: corners([0, 0], [100, 50], [0, 100]) },
  { name: "Triangle left", corners: corners([100, 0], [100, 100], [0, 50]) },
  {
    name: "Diamond",
    corners: corners([50, 0], [100, 50], [50, 100], [0, 50]),
  },
  {
    name: "Slanted end",
    corners: corners([0, 0], [100, 0], [100, 78], [0, 100]),
  },
  {
    name: "Tilted box",
    corners: corners([22, 0], [100, 0], [78, 100], [0, 100]),
  },
  { name: "Pentagon", corners: ring(5) },
  {
    name: "Hexagon",
    corners: corners(
      [25, 0],
      [75, 0],
      [100, 50],
      [75, 100],
      [25, 100],
      [0, 50],
    ),
  },
  {
    name: "Octagon",
    corners: corners(
      [30, 0],
      [70, 0],
      [100, 30],
      [100, 70],
      [70, 100],
      [30, 100],
      [0, 70],
      [0, 30],
    ),
  },
  { name: "Star", corners: ring(10, 0.4) },
  { name: "Badge", corners: ring(24, 0.86) },
  {
    name: "Arrow",
    corners: corners(
      [0, 28],
      [58, 28],
      [58, 0],
      [100, 50],
      [58, 100],
      [58, 72],
      [0, 72],
    ),
  },
  {
    name: "Ribbon",
    corners: corners(
      [0, 0],
      [100, 0],
      [82, 50],
      [100, 100],
      [0, 100],
      [18, 50],
    ),
  },
  {
    name: "Speech bubble",
    corners: corners(
      [0, 0],
      [100, 0],
      [100, 76],
      [42, 76],
      [22, 100],
      [22, 76],
      [0, 76],
    ),
  },
  {
    name: "Cross",
    corners: corners(
      [33, 0],
      [67, 0],
      [67, 33],
      [100, 33],
      [100, 67],
      [67, 67],
      [67, 100],
      [33, 100],
      [33, 67],
      [0, 67],
      [0, 33],
      [33, 33],
    ),
  },
];

/** Keeps a value inside the box and on the chosen raster. */
export const snap = (value: number, step: number): number =>
  round(clamp(Math.round(value / step) * step, 0, 100), 1);

/** Adds a corner in the middle of the longest side. */
export const addCorner = (list: readonly Corner[]): Corner[] => {
  /** Measures the side that starts at a corner. */
  const side = (index: number) => {
    const next = list[(index + 1) % list.length];
    return Math.hypot(next.x - list[index].x, next.y - list[index].y);
  };
  const longest = list.reduce(
    (best, _, index) => (side(index) > side(best) ? index : best),
    0,
  );
  const [a, b] = [list[longest], list[(longest + 1) % list.length]];
  return [
    ...list.slice(0, longest + 1),
    { x: round((a.x + b.x) / 2, 1), y: round((a.y + b.y) / 2, 1) },
    ...list.slice(longest + 1),
  ];
};

/** Writes a percentage, with a bare 0 for nothing. */
const percent = (value: number): string => (value ? `${value}%` : "0");

/** Writes the shape as a clip-path value. */
export const clipValue = (clip: Clip): string => {
  if (clip.kind === "polygon")
    return `polygon(${clip.corners.map(({ x, y }) => `${percent(x)} ${percent(y)}`).join(", ")})`;
  const size =
    clip.kind === "circle"
      ? percent(clip.radius)
      : `${percent(clip.across)} ${percent(clip.down)}`;
  return `${clip.kind}(${size} at ${percent(clip.x)} ${percent(clip.y)})`;
};

/** Returns the shape in pixels for a picture of a given size, by the same rules as CSS. */
export const clipInPixels = (clip: Clip, width: number, height: number) => {
  if (clip.kind === "polygon")
    return {
      kind: "polygon" as const,
      corners: clip.corners.map(({ x, y }) => ({
        x: (x / 100) * width,
        y: (y / 100) * height,
      })),
    };
  // CSS measures the radius of a circle against the diagonal, divided by the root of two.
  const base = Math.hypot(width, height) / Math.SQRT2;
  return {
    kind: "ellipse" as const,
    x: (clip.x / 100) * width,
    y: (clip.y / 100) * height,
    across:
      clip.kind === "circle"
        ? (clip.radius / 100) * base
        : (clip.across / 100) * width,
    down:
      clip.kind === "circle"
        ? (clip.radius / 100) * base
        : (clip.down / 100) * height,
  };
};
