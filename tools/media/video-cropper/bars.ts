import type { Rect, Size } from "@/tools/image/_kit/size-plan";

/** Brightness from 0 to 255 up to which a dot counts as black. Compressed black is never perfectly even. */
const DARK = 26;

/** Part of a line that may be brighter, such as a small logo or noise. */
const STRAY = 0.01;

/** Finds the area inside of black bars. Bars have to be black in all pictures, since a dark scene can look the same. */
export const areaInside = (
  /** Pictures of the same size, four numbers for each dot. */
  pictures: readonly Uint8ClampedArray[],
  { width, height }: Size,
): Rect | undefined => {
  /** Tells whether a row or a column is black in every picture. */
  const isBlack = (at: number, isRow: boolean): boolean => {
    const length = isRow ? width : height;
    return pictures.every((data) => {
      let bright = 0;
      for (let step = 0; step < length; step += 1) {
        const dot = (isRow ? at * width + step : step * width + at) * 4;
        const light =
          data[dot] * 0.299 + data[dot + 1] * 0.587 + data[dot + 2] * 0.114;
        if (light > DARK) bright += 1;
      }
      return bright <= length * STRAY;
    });
  };
  let [top, bottom, left, right] = [0, height, 0, width];
  while (top < bottom && isBlack(top, true)) top += 1;
  while (bottom > top && isBlack(bottom - 1, true)) bottom -= 1;
  while (left < right && isBlack(left, false)) left += 1;
  while (right > left && isBlack(right - 1, false)) right -= 1;
  const area = { x: left, y: top, width: right - left, height: bottom - top };
  // A video that is black all over has no bars.
  return area.width > 0 && area.height > 0 ? area : undefined;
};
