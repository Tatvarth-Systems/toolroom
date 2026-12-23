import type { Bytes } from "@/tools/developer/_kit/bytes";
import { latin1 } from "@/tools/security/_kit/image-parts";

/** Pixels that a reader of ours unpacked, four bytes each, with whether they use the wider colors of Display P3. */
export type RawPixels = {
  data: Bytes;
  width: number;
  height: number;
  isWide: boolean;
};

/** Tells whether a color profile is Display P3, by its name in plain or in two-byte letters. */
export const isDisplayP3 = (profile: Uint8Array): boolean =>
  latin1(profile).replaceAll("\0", "").includes("Display P3");

/** Hands pixels to the browser in their own color space, so that wide colors don't turn dull. */
export const toBitmap = ({
  data,
  width,
  height,
  isWide,
}: RawPixels): Promise<ImageBitmap> => {
  const pixels = new Uint8ClampedArray(data.buffer, data.byteOffset);
  return createImageBitmap(
    isWide
      ? new ImageData(pixels, width, height, { colorSpace: "display-p3" })
      : new ImageData(pixels, width, height),
  );
};

/** Turns pixels upright by the orientation number (1 to 8) that cameras and scanners write. */
export const turnUpright = (
  pixels: RawPixels,
  orientation: number,
): RawPixels => {
  if (orientation < 2 || orientation > 8) return pixels;
  const { width, height } = pixels;
  const isSideways = orientation > 4;
  const [w, h] = isSideways ? [height, width] : [width, height];
  const from = new Uint32Array(pixels.data.slice(0, width * height * 4).buffer);
  const to = new Uint32Array(w * h);
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const [u, v] = isSideways ? [y, x] : [x, y];
      const fromRight = [2, 3, 7, 8].includes(orientation);
      const fromBottom = [3, 4, 6, 7].includes(orientation);
      const column = fromRight ? width - 1 - u : u;
      const row = fromBottom ? height - 1 - v : v;
      to[y * w + x] = from[row * width + column];
    }
  return { ...pixels, data: new Uint8Array(to.buffer), width: w, height: h };
};
