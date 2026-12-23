import type { ViewerDocument } from "../_kit/viewer";
import type { Box } from "../_marks/marks";

/** Writes a color as HEX. */
const toHex = (channels: readonly number[]): string =>
  `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;

/** Finds the color of the paper and that of the letters in a small picture of some text. */
export const pickColors = (
  data: Uint8ClampedArray,
): { paper: string; ink: string } => {
  const counts = new Map<number, number>();
  for (let at = 0; at < data.length; at += 4) {
    const key = (data[at] << 16) | (data[at + 1] << 8) | data[at + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  /** Splits a color into red, green and blue. */
  const split = (key: number) => [key >> 16, (key >> 8) & 255, key & 255];
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);
  const paper = split(ranked[0]?.[0] ?? 0xffffff);
  /** Tells how far a color is from the paper. */
  const distance = (key: number) =>
    split(key).reduce(
      (sum, value, channel) => sum + Math.abs(value - paper[channel]),
      0,
    );
  // The edges of letters are blends, so the color farthest away from the paper is that of the letters.
  const least = Math.max(2, data.length / 4 / 2000);
  const far = ranked
    .filter(([, count]) => count >= least)
    .reduce(
      (best, [key]) => (distance(key) > distance(best) ? key : best),
      ranked[0]?.[0] ?? 0,
    );
  return {
    paper: toHex(paper),
    ink: distance(far) < 60 ? "#000000" : toHex(split(far)),
  };
};

/** Looks at an area of a page to find the color of its paper and its letters. */
export const sampleColors = async (
  document: ViewerDocument,
  page: number,
  { x, y, width, height }: Box,
): Promise<{ paper: string; ink: string }> => {
  const { drawPage } = await import("../_kit/viewer");
  const scale = 3;
  const canvas = await drawPage(await document.getPage(page + 1), scale);
  const real =
    canvas.width /
    (await document.getPage(page + 1)).getViewport({ scale: 1 }).width;
  const { data } = canvas
    .getContext("2d")!
    .getImageData(
      Math.max(0, Math.floor(x * real)),
      Math.max(0, Math.floor(y * real)),
      Math.max(1, Math.ceil(width * real)),
      Math.max(1, Math.ceil(height * real)),
    );
  canvas.width = 0;
  return pickColors(data);
};
