/** A picture as plain numbers: one per pixel for gray, or red, green, blue and an unused fourth for color. */
export type Pixels = {
  width: number;
  height: number;
  channels: 1 | 4;
  data: Uint8ClampedArray<ArrayBuffer>;
};

/** Reads and writes color JPEG files, which only a browser can do fast. */
export type Codec = {
  /** Reads a JPEG at the size that is wanted. */
  read: (jpeg: Uint8Array, width: number, height: number) => Promise<Pixels>;
  write: (pixels: Pixels, quality: number) => Promise<Uint8Array<ArrayBuffer>>;
};

/** Makes a picture smaller by averaging the pixels that fall together. */
export const shrinkPixels = (
  pixels: Pixels,
  width: number,
  height: number,
): Pixels => {
  const { channels, data } = pixels;
  if (width >= pixels.width && height >= pixels.height) return pixels;
  const result = new Uint8ClampedArray(width * height * channels);
  const [stepX, stepY] = [pixels.width / width, pixels.height / height];
  /** Lists the old pixels that a new one covers, with the share of each. */
  const cover = (index: number, step: number, most: number) => {
    const [from, to] = [index * step, Math.min(most, (index + 1) * step)];
    const parts: [number, number][] = [];
    for (let at = Math.floor(from); at < to - 1e-9; at += 1)
      parts.push([at, Math.min(to, at + 1) - Math.max(from, at)]);
    return parts;
  };
  const columns = Array.from({ length: width }, (_, x) =>
    cover(x, stepX, pixels.width),
  );
  const row = new Float64Array(width * channels);
  for (let y = 0; y < height; y += 1) {
    row.fill(0);
    let rows = 0;
    for (const [oldY, shareY] of cover(y, stepY, pixels.height)) {
      rows += shareY;
      const start = oldY * pixels.width;
      for (let x = 0; x < width; x += 1)
        for (const [oldX, shareX] of columns[x]) {
          const from = (start + oldX) * channels;
          const share = shareX * shareY;
          for (let channel = 0; channel < channels; channel += 1)
            row[x * channels + channel] += data[from + channel] * share;
        }
    }
    const area = rows * stepX;
    for (let index = 0; index < row.length; index += 1)
      result[y * row.length + index] = row[index] / area;
  }
  return { width, height, channels, data: result };
};

/** Turns a color picture into brightness only. */
export const toGrayPixels = (pixels: Pixels): Pixels => {
  if (pixels.channels === 1) return pixels;
  const { width, height, data } = pixels;
  const gray = new Uint8ClampedArray(width * height);
  for (let index = 0, at = 0; index < gray.length; index += 1, at += 4)
    gray[index] =
      0.299 * data[at] + 0.587 * data[at + 1] + 0.114 * data[at + 2];
  return { width, height, channels: 1, data: gray };
};

/** Copies the first few channels of every color pixel: one for gray, or three for red, green and blue. */
export const takeChannels = (
  { width, height, data }: Pixels,
  count: 1 | 3,
): Uint8ClampedArray<ArrayBuffer> => {
  const result = new Uint8ClampedArray(width * height * count);
  for (let from = 0, to = 0; to < result.length; from += 4)
    for (let channel = 0; channel < count; channel += 1)
      result[to++] = data[from + channel];
  return result;
};

/** Gives the share of pixels that are clearly colored, from 0 to 1. */
export const colorShare = ({ data }: { data: Uint8ClampedArray }): number => {
  let count = 0;
  for (let at = 0; at < data.length; at += 4) {
    const [red, green, blue] = [data[at], data[at + 1], data[at + 2]];
    if (Math.max(red, green, blue) - Math.min(red, green, blue) > 16)
      count += 1;
  }
  return count / Math.max(1, data.length / 4);
};
