import type { Size } from "@/tools/image/_kit/size-plan";

import type { Range } from "../_kit/types";

/** Most pictures that are taken in one go. */
export const MOST_FRAMES = 500;

/** Lists moments from the start of a part to its end, one every so many seconds. */
export const everySeconds = ({ start, end }: Range, step: number): number[] =>
  Array.from(
    // The last moment lies before the end, where no picture is left.
    { length: Math.max(1, Math.ceil((end - start) / step - 0.001)) },
    (_, index) => start + index * step,
  );

/** Spreads a number of moments evenly, each in the middle of its share. */
export const spread = ({ start, end }: Range, count: number): number[] =>
  Array.from(
    { length: count },
    (_, index) => start + ((index + 0.5) / count) * (end - start),
  );

/** Finds the middle of the next or previous picture, so that rounding can't hit the wrong one. */
export const stepFrame = (now: number, rate: number, by: -1 | 1): number =>
  Math.max(0, (Math.floor(now * rate + 0.01) + by + 0.5) / rate);

/** Writes a moment so that it can be part of a file name and sorts by time. */
export const nameMoment = (seconds: number): string => {
  const hundredths = Math.round(seconds * 100);
  const two = (value: number) => String(Math.floor(value)).padStart(2, "0");
  return `${two(hundredths / 360_000)}-${two((hundredths / 6000) % 60)}-${two((hundredths / 100) % 60)}.${two(hundredths % 100)}`;
};

/** Works out the size of the pictures on a sheet and of the sheet itself. */
export const planSheet = (
  video: Size,
  { width, columns, rows }: { width: number; columns: number; rows: number },
): { cell: Size; gap: number; sheet: Size } => {
  const gap = Math.max(2, Math.round(width / 200));
  const across = Math.floor((width - gap * (columns + 1)) / columns);
  const cell = {
    width: across,
    height: Math.max(1, Math.round((across * video.height) / video.width)),
  };
  return {
    cell,
    gap,
    sheet: {
      width: columns * across + gap * (columns + 1),
      height: rows * cell.height + gap * (rows + 1),
    },
  };
};
