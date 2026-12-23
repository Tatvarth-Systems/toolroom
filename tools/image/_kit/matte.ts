import type { Size } from "./size-plan";

/** Averages values over a square around each dot. */
export const average = (
  source: Float32Array,
  { width, height }: Size,
  radius: number,
): Float32Array => {
  const across = new Float32Array(source.length);
  const both = new Float32Array(source.length);
  /** Runs along a row or column and keeps a sum of what is near. */
  const run = (
    from: Float32Array,
    to: Float32Array,
    start: number,
    step: number,
    count: number,
  ) => {
    let sum = 0;
    let inside = 0;
    for (let i = 0; i < Math.min(count, radius); i += 1) {
      sum += from[start + i * step];
      inside += 1;
    }
    for (let i = 0; i < count; i += 1) {
      if (i + radius < count) {
        sum += from[start + (i + radius) * step];
        inside += 1;
      }
      if (i - radius - 1 >= 0) {
        sum -= from[start + (i - radius - 1) * step];
        inside -= 1;
      }
      to[start + i * step] = sum / inside;
    }
  };
  for (let y = 0; y < height; y += 1) run(source, across, y * width, 1, width);
  for (let x = 0; x < width; x += 1) run(across, both, x, width, height);
  return both;
};

/** Spreads a color from where it is known to everywhere else. `weight` tells how sure each dot is. */
export const spread = (
  values: Float32Array,
  weight: Float32Array,
  size: Size,
  radius: number,
): Float32Array => {
  const weighted = values.map((value, i) => value * weight[i]);
  const result = new Float32Array(values.length);
  const isOpen = new Uint8Array(values.length).fill(1);
  let left = values.length;
  // What is too far from anything known waits for a wider round.
  for (let reach = radius; left; reach *= 2) {
    const isLast = reach >= Math.max(size.width, size.height);
    const sums = average(weighted, size, reach);
    const parts = average(weight, size, reach);
    for (let i = 0; i < result.length; i += 1)
      if (isOpen[i] && (parts[i] > 0.02 || isLast)) {
        result[i] = parts[i] > 1e-4 ? sums[i] / parts[i] : values[i];
        isOpen[i] = 0;
        left -= 1;
      }
  }
  return result;
};

/** What was learned about a person from a small copy of the photo. */
export type MatteGuide = Size & {
  /** For each dot, how light and dark in the photo turn into subject and background. */
  slope: Float32Array;
  start: Float32Array;
  /** Colors of the subject and of what is behind it, each spread over the whole picture. */
  front: Float32Array[];
  back: Float32Array[];
};

/** Weighs the channels of a dot the way eyes do; gives 0 to 1. */
const lightOf = (data: Uint8ClampedArray, at: number): number =>
  (data[at] * 0.299 + data[at + 1] * 0.587 + data[at + 2] * 0.114) / 255;

/** Prepares a small matte for the full size. `small` holds the photo in the size of the matte. */
export const studyMatte = (
  small: Uint8ClampedArray,
  matte: Uint8Array,
  size: Size,
): MatteGuide => {
  // This is a guided filter: the matte follows the edges of the photo itself.
  const radius = 3;
  const share = Float32Array.from(matte, (value) => value / 255);
  const light = share.map((_, i) => lightOf(small, i * 4));
  const meanLight = average(light, size, radius);
  const meanShare = average(share, size, radius);
  const both = average(
    light.map((value, i) => value * share[i]),
    size,
    radius,
  );
  const square = average(
    light.map((value) => value * value),
    size,
    radius,
  );
  const slope = both.map(
    (value, i) =>
      (value - meanLight[i] * meanShare[i]) /
      (square[i] - meanLight[i] ** 2 + 4e-4),
  );
  const start = meanShare.map((value, i) => value - slope[i] * meanLight[i]);
  const rest = share.map((value) => 1 - value);
  const channels = [0, 1, 2].map((c) => share.map((_, i) => small[i * 4 + c]));
  // Dots that are only partly the subject say little about its color.
  const sure = share.map((value) => value ** 4);
  const clear = rest.map((value) => value ** 4);
  return {
    ...size,
    slope: average(slope, size, radius),
    start: average(start, size, radius),
    front: channels.map((channel) => spread(channel, sure, size, 5)),
    back: channels.map((channel) => spread(channel, clear, size, 5)),
  };
};

/** Makes everything but the person see-through in place, and takes the old background out of the colors of hair and edges. */
export const cutPerson = (
  data: Uint8ClampedArray,
  { width, height }: Size,
  guide: MatteGuide,
  /** From 0 to 100; more cuts closer to the person. */
  tight: number,
): void => {
  const from = 0.04 + (tight / 100) * 0.7;
  for (let y = 0; y < height; y += 1) {
    const v = Math.min(
      guide.height - 1,
      Math.max(0, ((y + 0.5) * guide.height) / height - 0.5),
    );
    const top = Math.floor(v);
    const below = top < guide.height - 1 ? guide.width : 0;
    const fy = v - top;
    for (let x = 0; x < width; x += 1) {
      const u = Math.min(
        guide.width - 1,
        Math.max(0, ((x + 0.5) * guide.width) / width - 0.5),
      );
      const left = Math.floor(u);
      const right = left < guide.width - 1 ? 1 : 0;
      const fx = u - left;
      const near = top * guide.width + left;
      /** Reads a value between the dots of the small copy. */
      const read = (values: Float32Array): number =>
        (values[near] * (1 - fx) + values[near + right] * fx) * (1 - fy) +
        (values[near + below] * (1 - fx) + values[near + below + right] * fx) *
          fy;
      const at = (y * width + x) * 4;
      const raw = read(guide.slope) * lightOf(data, at) + read(guide.start);
      const share = Math.min(1, Math.max(0, (raw - from) / (0.96 - from)));
      if (share < 1 && share > 0)
        for (let c = 0; c < 3; c += 1) {
          const front = read(guide.front[c]);
          const back = read(guide.back[c]);
          data[at + c] =
            front + share * (data[at + c] - share * front - (1 - share) * back);
        }
      data[at + 3] *= share;
    }
  }
};
