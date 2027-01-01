import { round } from "@/lib/color";

export type Size = { width: number; height: number };

/** Shapes with a common name or use, widest last. */
export const NAMED: readonly (Size & { name: string; use: string })[] = [
  { name: "9:16", width: 9, height: 16, use: "Stories, Reels, Shorts" },
  { name: "2:3", width: 2, height: 3, use: "Upright photos, posters" },
  { name: "3:4", width: 3, height: 4, use: "Upright phone photos" },
  { name: "4:5", width: 4, height: 5, use: "Upright social posts" },
  { name: "1:1", width: 1, height: 1, use: "Square posts, profile pictures" },
  { name: "5:4", width: 5, height: 4, use: "8 × 10 inch prints" },
  { name: "4:3", width: 4, height: 3, use: "Phone photos, tablets, slides" },
  { name: "3:2", width: 3, height: 2, use: "Camera photos, 4 × 6 inch prints" },
  { name: "16:10", width: 16, height: 10, use: "Laptop screens" },
  { name: "16:9", width: 16, height: 9, use: "Video, TV, slides" },
  { name: "1.85:1", width: 1.85, height: 1, use: "Cinema" },
  { name: "2:1", width: 2, height: 1, use: "Wide banners" },
  { name: "21:9", width: 64, height: 27, use: "Ultrawide monitors" },
  {
    name: "2.39:1",
    width: 2.39,
    height: 1,
    use: "Widescreen cinema, 3440 × 1440 monitors",
  },
];

/** Returns the largest number that divides both. */
const commonDivisor = (a: number, b: number): number =>
  b ? commonDivisor(b, a % b) : a;

/** Shortens a ratio to the smallest whole numbers, e.g. 1920 × 1080 to 16:9 and 1.85 × 1 to 37:20. */
export const simplify = ({ width, height }: Size): Size => {
  let [a, b] = [width, height];
  for (
    let i = 0;
    i < 4 && !(Number.isInteger(a) && Number.isInteger(b));
    i += 1
  ) {
    a = round(a * 10, 6);
    b = round(b * 10, 6);
  }
  [a, b] = [Math.round(a), Math.round(b)];
  const divisor = commonDivisor(a, b) || 1;
  return { width: a / divisor, height: b / divisor };
};

/** Finds the named shape closest to a size, and how much wider or narrower it is in percent. */
export const nearest = ({
  width,
  height,
}: Size): { shape: (typeof NAMED)[number]; off: number } => {
  const ratio = width / height;
  /** Returns the difference on a scale where double and half are equally far. */
  const distance = (shape: Size) =>
    Math.abs(Math.log(ratio / (shape.width / shape.height)));
  const shape = NAMED.reduce((best, next) =>
    distance(next) < distance(best) ? next : best,
  );
  return {
    shape,
    off: round((ratio / (shape.width / shape.height) - 1) * 100, 2),
  };
};

/** Rounds a side to whole pixels, or to even ones as video needs. */
export const wholeSide = (value: number, even: boolean): number =>
  Math.max(even ? 2 : 1, even ? Math.round(value / 2) * 2 : Math.round(value));

/** Returns the side that belongs to a new width or height without stretching. */
export const otherSide = (
  original: Size,
  side: "width" | "height",
  value: number,
  even: boolean,
): number =>
  wholeSide(
    side === "width"
      ? (value * original.height) / original.width
      : (value * original.width) / original.height,
    even,
  );

export type Reshape = Size & {
  /** Pixels taken away or added on each side in total. */
  across: number;
  down: number;
};

/** Returns the largest part of a picture that has another shape. */
export const cropTo = (size: Size, shape: Size): Reshape => {
  const ratio = shape.width / shape.height;
  const wide = size.width / size.height > ratio;
  const width = wide ? wholeSide(size.height * ratio, false) : size.width;
  const height = wide ? size.height : wholeSide(size.width / ratio, false);
  return {
    width,
    height,
    across: size.width - width,
    down: size.height - height,
  };
};

/** Returns the smallest frame of another shape that holds the whole picture. */
export const frameFor = (size: Size, shape: Size): Reshape => {
  const ratio = shape.width / shape.height;
  const wide = size.width / size.height > ratio;
  const width = wide ? size.width : wholeSide(size.height * ratio, false);
  const height = wide ? wholeSide(size.width / ratio, false) : size.height;
  return {
    width,
    height,
    across: width - size.width,
    down: height - size.height,
  };
};
