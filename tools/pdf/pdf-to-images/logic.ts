import type { PictureType } from "../_kit/canvas-file";
import type { PageSize } from "../_kit/types";

/** Longest side a format can store. */
const LONGEST: Record<PictureType, number> = {
  // The format allows 65,535, but the library in browsers cuts pictures off here.
  jpg: 65_500,
  png: 2 ** 31 - 1,
  webp: 16_383,
};

/** Works out how many pixels a page gets. */
export const pixelSize = (
  { width, height }: Pick<PageSize, "width" | "height">,
  dpi: number,
): [number, number] => [
  Math.max(1, Math.round((width / 72) * dpi)),
  Math.max(1, Math.round((height / 72) * dpi)),
];

/** Names a picture after its page, with zeros in front so that folders sort them right. */
export const pictureName = (
  base: string,
  page: number,
  count: number,
  type: PictureType,
): string =>
  count === 1
    ? `${base}.${type}`
    : `${base}-page-${String(page + 1).padStart(String(count).length, "0")}.${type}`;

export type LongPlan = {
  width: number;
  height: number;
  places: { page: number; left: number; top: number }[];
};

/** Puts pages below each other, narrower ones in the middle. */
export const planLong = (
  sizes: readonly PageSize[],
  pages: readonly number[],
  dpi: number,
): LongPlan => {
  const pixels = pages.map((page) => pixelSize(sizes[page], dpi));
  const width = Math.max(...pixels.map(([across]) => across));
  let top = 0;
  const places = pages.map((page, index) => {
    const [across, down] = pixels[index];
    const place = { page, left: Math.round((width - across) / 2), top };
    top += down;
    return place;
  });
  return { width, height: top, places };
};

/** Says why a picture can't be stored in a format, if it can't. */
export const checkSize = (
  width: number,
  height: number,
  type: PictureType,
): string | undefined => {
  const most = LONGEST[type];
  const side = Math.max(width, height);
  return side > most
    ? `The picture would be ${side.toLocaleString("en-US")} pixels long, and ${type === "webp" ? "WebP" : "JPG"} ends at ${most.toLocaleString("en-US")}. Choose fewer pages, fewer dots per inch or PNG.`
    : undefined;
};
