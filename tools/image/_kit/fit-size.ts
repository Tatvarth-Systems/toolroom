import type { Bytes } from "@/tools/developer/_kit/bytes";

export type Attempt = { data: Bytes; scale: number; quality: number };

/** Quality below which it is better to use fewer pixels. */
const GOOD = 75;
const BEST = 95;
/** Lowest quality to try when the number of pixels has to stay. */
const POOREST = 4;

/**
 * Finds the best-looking file that isn't larger than a limit. It first looks for the number of
 * pixels that fits at a good quality, then raises the quality as far as there is room.
 * Gives undefined when even the poorest try is too large.
 */
export const fitSize = async (
  write: (scale: number, quality: number) => Promise<Bytes>,
  limit: number,
  {
    keepPixels = false,
    startScale = 1,
  }: { keepPixels?: boolean; startScale?: number } = {},
): Promise<Attempt | undefined> => {
  const fitting: Attempt[] = [];
  /** Makes a file, keeps it when it fits, and tells its size. */
  const attempt = async (scale: number, quality: number) => {
    const data = await write(scale, quality);
    if (data.length <= limit) fitting.push({ data, scale, quality });
    return data.length;
  };
  /** Gives the fitting file with the most pixels, and among those the best quality. */
  const best = () =>
    fitting.reduce<Attempt | undefined>(
      (top, one) =>
        !top ||
        one.scale > top.scale ||
        (one.scale === top.scale && one.quality > top.quality)
          ? one
          : top,
      undefined,
    );

  let scale = keepPixels ? 1 : Math.min(1, startScale);
  let low = GOOD;
  let high = BEST;
  if (keepPixels) {
    if ((await attempt(1, GOOD)) > limit) {
      [low, high] = [POOREST, GOOD];
      if ((await attempt(1, POOREST)) > limit) return undefined;
    }
  } else {
    for (let round = 0; round < 8; round += 1) {
      const room = limit / (await attempt(scale, GOOD));
      if (room >= 1 && (scale === 1 || room < 1.25)) break;
      const next = Math.min(1, scale * Math.sqrt(room) * 0.97);
      // Going back to a size that isn't larger than a fitting one leads nowhere.
      if (next <= (best()?.scale ?? 0)) break;
      scale = next;
    }
    const found = best();
    if (!found) return undefined;
    scale = found.scale;
  }

  while (high - low > 2) {
    const middle = Math.round((low + high) / 2);
    if ((await attempt(scale, middle)) <= limit) low = middle;
    else high = middle;
  }
  return best();
};

/** Guesses how far a picture has to shrink for a limit, so that large photos need fewer tries. */
export const guessScale = (pixels: number, limit: number): number =>
  // 1.2 bits for each pixel is a detailed JPG at good quality.
  Math.min(1, Math.sqrt((limit * 8) / 1.2 / pixels) * 1.3);

/** Longest comment that fits into one part of a JPG. */
const LONGEST = 65_533;

/** Makes a JPG larger with empty comments, which programs skip. For forms that refuse small files. */
export const padJpeg = (jpeg: Bytes, size: number): Bytes => {
  const comments: number[] = [];
  // Every comment has 4 bytes around its text.
  for (let missing = size - jpeg.length; missing > 0;) {
    const length = Math.min(LONGEST, Math.max(0, missing - 4));
    comments.push(length);
    missing -= length + 4;
  }
  if (!comments.length) return jpeg;
  const extra = comments.reduce((sum, length) => sum + length + 4, 0);
  const result = new Uint8Array(jpeg.length + extra);
  // The first part, JFIF, has to stay in front.
  const isJfif = jpeg[2] === 0xff && jpeg[3] === 0xe0;
  let at = isJfif ? 4 + jpeg[4] * 256 + jpeg[5] : 2;
  const rest = jpeg.subarray(at);
  result.set(jpeg.subarray(0, at));
  for (const length of comments) {
    result.set([0xff, 0xfe, (length + 2) >> 8, (length + 2) & 255], at);
    result.fill(0x20, at + 4, at + 4 + length);
    at += length + 4;
  }
  result.set(rest, at);
  return result;
};
