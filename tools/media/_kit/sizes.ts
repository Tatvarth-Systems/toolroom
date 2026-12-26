import type { Size } from "@/tools/image/_kit/size-plan";

/** Rounds a length in pixels to an even number, since video encoders take no others. */
export const makeEven = (pixels: number): number =>
  Math.max(2, Math.round(pixels / 2) * 2);

/** Rounds both sides to even numbers. */
export const evenSize = ({ width, height }: Size): Size => ({
  width: makeEven(width),
  height: makeEven(height),
});

/** Scales a size so that its shorter side gets a length. "1080p" names this side. */
export const toShortSide = (size: Size, short: number): Size => {
  const scale = short / Math.min(size.width, size.height);
  return evenSize({ width: size.width * scale, height: size.height * scale });
};

/** The largest size with the shape of the first that fits into the second. */
export const fitInside = (size: Size, box: Size): Size => {
  const scale = Math.min(box.width / size.width, box.height / size.height);
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
};
