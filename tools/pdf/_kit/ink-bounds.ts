import type { View } from "./placement";

export type Drawn = { data: Uint8ClampedArray; width: number; height: number };

/** How much darker or lighter than the paper something has to be to count, from 0 to 255. */
export const CONTRAST = 40;

/** Dots that a row or column needs, so that single specks of dust don't count. */
const ENOUGH = 2;

/** Dots in a row that make a line. Such a line counts even when it is only one dot thick. */
const LINE = 8;

/** Gives the brightness of every dot. */
export const readShades = ({ data, width, height }: Drawn): Uint8Array =>
  Uint8Array.from(
    { length: width * height },
    (_, at) =>
      data[at * 4] * 0.299 +
      data[at * 4 + 1] * 0.587 +
      data[at * 4 + 2] * 0.114,
  );

/** Finds the most common brightness, which is that of the paper. */
export const paperShade = (shades: Uint8Array): number => {
  const counts = new Uint32Array(256);
  for (const shade of shades) counts[shade] += 1;
  return counts.indexOf(Math.max(...counts));
};

/** Finds the smallest area that holds all there is to see in each part of a drawn page, or undefined where a part is empty. */
export const inkBounds = (
  drawn: Drawn,
  parts: readonly View[],
): (View | undefined)[] => {
  const { width, height } = drawn;
  const shades = readShades(drawn);
  const paper = paperShade(shades);
  return parts.map((part) => {
    const [x0, x1] = [part.left, part.right].map((at) =>
      Math.round(at * width),
    );
    const [y0, y1] = [part.top, part.bottom].map((at) =>
      Math.round(at * height),
    );
    const rows = new Uint32Array(height);
    const columns = new Uint32Array(width);
    /** Whether a dot stands out from the paper. */
    const isInk = (x: number, y: number) =>
      Math.abs(shades[y * width + x] - paper) > CONTRAST;
    for (let y = y0; y < y1; y += 1) {
      let run = 0;
      for (let x = x0; x <= x1; x += 1) {
        if (x < x1 && isInk(x, y)) {
          rows[y] += 1;
          columns[x] += 1;
          run += 1;
          continue;
        }
        if (run >= LINE)
          for (let at = x - run; at < x; at += 1) columns[at] += 1;
        run = 0;
      }
    }
    for (let x = x0; x < x1; x += 1) {
      let run = 0;
      for (let y = y0; y <= y1; y += 1) {
        if (y < y1 && isInk(x, y)) {
          run += 1;
          continue;
        }
        if (run >= LINE) for (let at = y - run; at < y; at += 1) rows[at] += 1;
        run = 0;
      }
    }
    /** Finds the first and last line with enough dots. */
    const ends = (counts: Uint32Array) => [
      counts.findIndex((count) => count >= ENOUGH),
      counts.findLastIndex((count) => count >= ENOUGH) + 1,
    ];
    const [top, bottom] = ends(rows);
    const [left, right] = ends(columns);
    return top < 0 || left < 0
      ? undefined
      : {
          left: left / width,
          top: top / height,
          right: right / width,
          bottom: bottom / height,
        };
  });
};

/** Finds the smallest area that holds several others. */
export const joinViews = (
  views: readonly (View | undefined)[],
): View | undefined =>
  views.reduce<View | undefined>(
    (all, view) =>
      all && view
        ? {
            left: Math.min(all.left, view.left),
            top: Math.min(all.top, view.top),
            right: Math.max(all.right, view.right),
            bottom: Math.max(all.bottom, view.bottom),
          }
        : (all ?? view),
    undefined,
  );

/** Makes an area larger on all sides, up to the edge of the page. The room is given as shares of the width and height. */
export const growView = (
  { left, top, right, bottom }: View,
  [across, down]: readonly [number, number],
): View => ({
  left: Math.max(0, left - across),
  top: Math.max(0, top - down),
  right: Math.min(1, right + across),
  bottom: Math.min(1, bottom + down),
});
