export type Size = { width: number; height: number };
export type Rect = Size & { x: number; y: number };

/** How a picture is brought to a new size. */
export type Resize =
  | { by: "percent"; percent: number }
  | {
      by: "box";
      /** Pixels; leave one out to have it follow from the shape of the picture. */
      width?: number;
      height?: number;
      /** What to do when the shape differs: stay inside, cut off the rest, add a border, or distort. */
      fit: "inside" | "fill" | "pad" | "stretch";
      /** Whether a picture smaller than the box may grow. */
      enlarge: boolean;
    };

/** Which part of the picture goes where on the new one. */
export type SizePlan = { size: Size; from: Rect; to: Rect };

/** Longest side that every format here allows; WebP has the lowest limit. */
export const MAX_SIDE = 16_383;

/** Rounds to a whole number of pixels, at least one. */
const pixels = (value: number): number => Math.max(1, Math.round(value));

/** Covers a whole area from its corner. */
export const wholeOf = ({ width, height }: Size): Rect => ({
  x: 0,
  y: 0,
  width,
  height,
});

/** Scales a size and keeps its shape. */
export const scaleSize = ({ width, height }: Size, scale: number): Size => ({
  width: pixels(width * scale),
  height: pixels(height * scale),
});

/** Finds the largest area of a shape, given as width divided by height, in the middle of a picture. */
export const centerCrop = (source: Size, ratio: number): Rect => {
  const isWider = source.width / source.height > ratio;
  const width = isWider ? pixels(source.height * ratio) : source.width;
  const height = isWider ? source.height : pixels(source.width / ratio);
  return {
    x: Math.round((source.width - width) / 2),
    y: Math.round((source.height - height) / 2),
    width,
    height,
  };
};

/** Works out the new size of a picture and how it is placed on it. */
export const planSize = (source: Size, resize?: Resize): SizePlan => {
  const whole = wholeOf(source);
  /** Uses all of the picture for all of the new one. */
  const plain = (size: Size): SizePlan => ({
    size,
    from: whole,
    to: wholeOf(size),
  });
  if (!resize) return plain(source);
  if (resize.by === "percent")
    return plain(scaleSize(source, resize.percent / 100));

  const { width, height, fit, enlarge } = resize;
  if (!width && !height) return plain(source);
  if (!width || !height || fit === "inside") {
    const scale = Math.min(
      width ? width / source.width : Infinity,
      height ? height / source.height : Infinity,
    );
    return scale > 1 && !enlarge
      ? plain(source)
      : plain(scaleSize(source, scale));
  }
  const size = { width, height };
  if (fit === "stretch") return plain(size);
  if (fit === "fill")
    return {
      size,
      from: centerCrop(source, width / height),
      to: wholeOf(size),
    };
  const inner = scaleSize(
    source,
    Math.min(
      enlarge ? Infinity : 1,
      width / source.width,
      height / source.height,
    ),
  );
  return {
    size,
    from: whole,
    to: {
      ...inner,
      x: Math.round((width - inner.width) / 2),
      y: Math.round((height - inner.height) / 2),
    },
  };
};

/** Quarter turns clockwise, and then a mirror image if asked for. */
export type Turn = { quarters: 0 | 1 | 2 | 3; mirror: boolean };

export const UPRIGHT: Turn = { quarters: 0, mirror: false };

/** Adds quarter turns to what is on screen, clockwise when positive. */
export const turnBy = ({ quarters, mirror }: Turn, by: number): Turn => ({
  // In a mirror, everything turns the other way.
  quarters: ((((quarters + (mirror ? -by : by)) % 4) + 4) %
    4) as Turn["quarters"],
  mirror,
});

/** Flips what is on screen from left to right, or upside down. */
export const flip = (turn: Turn, way: "across" | "down"): Turn => {
  const flipped = { ...turn, mirror: !turn.mirror };
  return way === "across" ? flipped : turnBy(flipped, 2);
};

/** Gives the size of a picture after quarter turns. */
export const turnedSize = (size: Size, { quarters }: Turn): Size =>
  quarters % 2 ? { width: size.height, height: size.width } : size;

/** Gives the largest size of the same shape that has no empty corners after a small tilt. */
export const tiltedSize = (size: Size, degrees: number): Size => {
  if (!degrees) return size;
  const angle = (Math.abs(degrees) * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const shape = size.width / size.height;
  const scale = 1 / Math.max(cos + sin / shape, cos + sin * shape);
  return {
    width: Math.max(1, Math.floor(size.width * scale)),
    height: Math.max(1, Math.floor(size.height * scale)),
  };
};
