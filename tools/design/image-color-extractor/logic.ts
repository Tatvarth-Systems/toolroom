import { toHex, toOklab, type Color } from "@/lib/color";

export type FoundColor = {
  hex: string;
  /** Part of the picture that is closest to this color, from 0 to 1. */
  share: number;
};

type Bucket = {
  lab: readonly [number, number, number];
  hex: string;
  count: number;
};

/** Pixels more see-through than this aren't part of the picture people see. */
const SOLID = 128;
const ROUNDS = 12;

/** Groups similar pixels, 32 levels per channel, so that a photo becomes a few thousand colors. */
const toBuckets = (pixels: Uint8ClampedArray): Bucket[] => {
  const sums = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < SOLID) continue;
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const sum = sums.get(key);
    if (sum) {
      sum[0] += r;
      sum[1] += g;
      sum[2] += b;
      sum[3] += 1;
    } else sums.set(key, [r, g, b, 1]);
  }
  return [...sums.values()].map(([r, g, b, count]) => {
    const color: Color = {
      r: r / count / 255,
      g: g / count / 255,
      b: b / count / 255,
      alpha: 1,
    };
    return { lab: toOklab(color), hex: toHex(color), count };
  });
};

/** How much more a change of hue counts than one of lightness, so that shades of one color stay together. */
const HUE_WEIGHT = 2;

/** Returns the squared distance between two OKLab points, with hue counting more than lightness. */
const gap = (a: readonly number[], b: readonly number[]): number =>
  (a[0] - b[0]) ** 2 +
  ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) * HUE_WEIGHT ** 2;

/** Returns the position of the closest center. */
const closest = (
  lab: readonly number[],
  centers: readonly (readonly number[])[],
): number => {
  let best = 0;
  for (let i = 1; i < centers.length; i += 1)
    if (gap(lab, centers[i]) < gap(lab, centers[best])) best = i;
  return best;
};

/** Finds the main colors of a picture from its RGBA pixels, most common first. The same picture always gives the same colors. */
export const extractColors = (
  pixels: Uint8ClampedArray,
  wanted: number,
): FoundColor[] => {
  const buckets = toBuckets(pixels);
  if (!buckets.length) return [];
  const total = buckets.reduce((sum, { count }) => sum + count, 0);

  // Starts at the most common color, then adds ones that are common and unlike those already chosen.
  const first = buckets.reduce((a, b) => (b.count > a.count ? b : a));
  let centers: (readonly number[])[] = [first.lab];
  while (centers.length < Math.min(wanted, buckets.length)) {
    let best = buckets[0];
    let bestScore = -1;
    for (const bucket of buckets) {
      const distance = gap(bucket.lab, centers[closest(bucket.lab, centers)]);
      const score = distance * Math.sqrt(bucket.count);
      if (score > bestScore) [best, bestScore] = [bucket, score];
    }
    if (bestScore <= 0) break;
    centers.push(best.lab);
  }

  for (let round = 0; round < ROUNDS; round += 1) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (const { lab, count } of buckets) {
      const sum = sums[closest(lab, centers)];
      for (let i = 0; i < 3; i += 1) sum[i] += lab[i] * count;
      sum[3] += count;
    }
    centers = centers.map((center, index) => {
      const [l, a, b, count] = sums[index];
      return count ? [l / count, a / count, b / count] : center;
    });
  }

  return centers
    .map((center, index) => {
      const members = buckets.filter(
        ({ lab }) => closest(lab, centers) === index,
      );
      if (!members.length) return undefined;
      // A real color from the picture looks better than the average, which tends to be muddy.
      const real = members.reduce((a, b) =>
        gap(b.lab, center) < gap(a.lab, center) ? b : a,
      );
      const count = members.reduce((sum, member) => sum + member.count, 0);
      return { hex: real.hex, share: count / total };
    })
    .filter((color) => color !== undefined)
    .sort((a, b) => b.share - a.share);
};
