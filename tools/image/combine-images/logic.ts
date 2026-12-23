import type { Seam } from "../_kit/seam";
import type { Rect, Size } from "../_kit/size-plan";
import type { Layout } from "../_kit/tiles";

export type CombineOptions = {
  way: "down" | "across";
  /** Whether pictures are brought to one width, or height when they lie side by side. */
  match: "largest" | "smallest" | "none";
  /** Where narrower pictures lie when sizes are left alone. */
  align: "start" | "center" | "end";
  /** Pixels between the pictures and around all of them. */
  gap: number;
  margin: number;
  background?: string;
};

/** Gives the part of each screenshot that the others don't show. */
export const cutRepeats = (
  pictures: readonly Size[],
  seams: readonly (Seam | null)[],
): Rect[] =>
  pictures.map(({ width, height }, index) => {
    const top = seams[index - 1]?.top ?? 0;
    const bottom = seams[index]?.bottom ?? 0;
    // Two finds that contradict each other must not swallow a whole picture.
    return top + bottom < height
      ? { x: 0, y: top, width, height: height - top - bottom }
      : { x: 0, y: 0, width, height };
  });

/** Lays pictures out in one row or column. */
export const planCombine = (
  parts: readonly Rect[],
  { way, match, align, gap, margin, background }: CombineOptions,
): Layout => {
  const isDown = way === "down";
  /** Gives the side that all pictures share. */
  const shared = ({ width, height }: Size) => (isDown ? width : height);
  const sides = parts.map(shared);
  const across = match === "smallest" ? Math.min(...sides) : Math.max(...sides);
  let at = margin;
  const tiles = parts.map((from, source) => {
    const scale = match === "none" ? 1 : across / shared(from);
    const size = {
      width: Math.max(1, Math.round(from.width * scale)),
      height: Math.max(1, Math.round(from.height * scale)),
    };
    const free = across - shared(size);
    const aside =
      margin +
      (align === "start" ? 0 : align === "end" ? free : Math.round(free / 2));
    const to = isDown
      ? { ...size, x: aside, y: at }
      : { ...size, x: at, y: aside };
    at += (isDown ? size.height : size.width) + gap;
    return { source, from, to };
  });
  const along = at - gap + margin;
  const wide = across + 2 * margin;
  return {
    size: isDown
      ? { width: wide, height: along }
      : { width: along, height: wide },
    tiles,
    background,
  };
};
