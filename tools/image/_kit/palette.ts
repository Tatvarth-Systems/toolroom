/** A picture in which every pixel is the number of a color in a list. */
export type Indexed = {
  width: number;
  height: number;
  /** One byte per pixel. */
  pixels: Uint8Array<ArrayBuffer>;
  /** Red, green, blue and opacity of each color. See-through colors come first. */
  colors: number[][];
};

type Source = { width: number; height: number; data: Uint8ClampedArray };

/** Similar colors counted together: how many, and their average, dimmed by its opacity. */
type Shade = { count: number; at: [number, number, number, number] };

/** Groups colors by their upper bits: 5 for each color and 4 for opacity. */
const keyOf = (r: number, g: number, b: number, a: number): number =>
  ((r >> 3) << 14) | ((g >> 3) << 9) | ((b >> 3) << 4) | (a >> 4);

const KEYS = 1 << 19;

/** Reads each pixel as one number, with opacity in the upper byte. */
const wordsOf = ({ data }: Source): Uint32Array =>
  new Uint32Array(data.buffer, data.byteOffset, data.length / 4);

/** Lists the exact colors, or gives undefined when there are more than fit. */
const exactColors = (
  words: Uint32Array,
  most: number,
): number[] | undefined => {
  const found = new Set<number>();
  let last = -1;
  for (const word of words) {
    if (word === last) continue;
    last = word;
    found.add(word);
    if (found.size > most) return undefined;
  }
  return [...found].sort((a, b) => (a >>> 24) - (b >>> 24));
};

/** Counts the shades of a picture. */
const countShades = ({ data }: Source): Shade[] => {
  const counts = new Uint32Array(KEYS);
  const sums = new Float64Array(KEYS * 4);
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    const r = (data[i] * a) / 255;
    const g = (data[i + 1] * a) / 255;
    const b = (data[i + 2] * a) / 255;
    const key = keyOf(r, g, b, a);
    counts[key] += 1;
    sums[key * 4] += r;
    sums[key * 4 + 1] += g;
    sums[key * 4 + 2] += b;
    sums[key * 4 + 3] += a;
  }
  const shades: Shade[] = [];
  counts.forEach((count, key) => {
    if (count)
      shades.push({
        count,
        at: [0, 1, 2, 3].map((c) => sums[key * 4 + c] / count) as Shade["at"],
      });
  });
  return shades;
};

type Box = { shades: Shade[]; mean: number[]; axis: number; spread: number };

/** Measures a group of shades: its average, and the channel in which it differs most. */
const measure = (shades: Shade[]): Box => {
  const mean = [0, 0, 0, 0];
  const squares = [0, 0, 0, 0];
  let total = 0;
  for (const { count, at } of shades) {
    total += count;
    for (let c = 0; c < 4; c += 1) {
      mean[c] += at[c] * count;
      squares[c] += at[c] * at[c] * count;
    }
  }
  let axis = 0;
  let spread = -1;
  for (let c = 0; c < 4; c += 1) {
    mean[c] /= total;
    const error = squares[c] - mean[c] * mean[c] * total;
    if (error > spread) [axis, spread] = [c, error];
  }
  return { shades, mean, axis, spread: shades.length > 1 ? spread : 0 };
};

/** Finds the nearest color of a list. */
const nearest = (
  list: Float64Array,
  r: number,
  g: number,
  b: number,
  a: number,
): number => {
  let best = 0;
  let least = Infinity;
  for (let i = 0; i < list.length; i += 4) {
    const dr = list[i] - r;
    const dg = list[i + 1] - g;
    const db = list[i + 2] - b;
    const da = list[i + 3] - a;
    const distance = dr * dr + dg * dg + db * db + da * da;
    if (distance < least) [least, best] = [distance, i];
  }
  return best / 4;
};

/** Picks the colors that stand for all shades with little error, the most see-through first. */
const pickColors = (shades: Shade[], most: number): Float64Array => {
  const boxes = [measure(shades)];
  while (boxes.length < most) {
    let widest = 0;
    boxes.forEach((box, index) => {
      if (box.spread > boxes[widest].spread) widest = index;
    });
    const { shades: group, mean, axis, spread } = boxes[widest];
    if (spread <= 1e-6) break;
    const low = group.filter(({ at }) => at[axis] <= mean[axis]);
    const high = group.filter(({ at }) => at[axis] > mean[axis]);
    if (low.length && high.length)
      boxes.splice(widest, 1, measure(low), measure(high));
    else boxes[widest].spread = 0;
  }
  const list = new Float64Array(boxes.flatMap(({ mean }) => mean));
  // Moves each color to the middle of the shades that are closest to it.
  for (let round = 0; round < 3; round += 1) {
    const sums = new Float64Array(boxes.length * 5);
    for (const { count, at } of shades) {
      const i = nearest(list, ...at) * 5;
      for (let c = 0; c < 4; c += 1) sums[i + c] += at[c] * count;
      sums[i + 4] += count;
    }
    for (let i = 0; i < boxes.length; i += 1)
      if (sums[i * 5 + 4])
        for (let c = 0; c < 4; c += 1)
          list[i * 4 + c] = sums[i * 5 + c] / sums[i * 5 + 4];
  }
  return new Float64Array(
    boxes
      .map((_, i) => [...list.subarray(i * 4, i * 4 + 4)])
      .sort((a, b) => a[3] - b[3])
      .flat(),
  );
};

/** Share of a rounding error that is passed on to the next pixels. Less than all of it keeps noise down. */
const DITHER = 0.7;

/** Gives every pixel the nearest color, and spreads the error so that soft shades don't turn into bands. */
const mapPixels = (
  { width, height, data }: Source,
  list: Float64Array,
): Uint8Array<ArrayBuffer> => {
  const pixels = new Uint8Array(width * height);
  // Remembers the answer for each group of colors, plus one, so that 0 means unknown.
  const known = new Uint16Array(KEYS);
  let ahead = new Float32Array((width + 2) * 4);
  let current = new Float32Array((width + 2) * 4);
  const value = [0, 0, 0, 0];
  for (let y = 0; y < height; y += 1) {
    [current, ahead] = [ahead, current];
    ahead.fill(0);
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const a = data[at + 3];
      for (let c = 0; c < 4; c += 1) {
        const plain = c < 3 ? (data[at + c] * a) / 255 : a;
        value[c] = a
          ? Math.min(255, Math.max(0, plain + current[(x + 1) * 4 + c]))
          : 0;
      }
      const key = keyOf(value[0], value[1], value[2], value[3]);
      if (!known[key])
        known[key] = nearest(list, value[0], value[1], value[2], value[3]) + 1;
      const index = known[key] - 1;
      pixels[y * width + x] = index;
      if (!a) continue;
      for (let c = 0; c < 4; c += 1) {
        const error = (value[c] - list[index * 4 + c]) * (DITHER / 16);
        current[(x + 2) * 4 + c] += error * 7;
        ahead[x * 4 + c] += error * 3;
        ahead[(x + 1) * 4 + c] += error * 5;
        ahead[(x + 2) * 4 + c] += error;
      }
    }
  }
  return pixels;
};

/** Reduces a picture to a list of at most 256 colors. One that has no more than that stays exactly as it is. */
export const toIndexed = (source: Source, most = 256): Indexed => {
  const { width, height } = source;
  const words = wordsOf(source);
  const exact = exactColors(words, most);
  if (exact) {
    const places = new Map(exact.map((word, index) => [word, index]));
    return {
      width,
      height,
      pixels: Uint8Array.from(words, (word) => places.get(word)!),
      colors: exact.map((word) => [
        word & 255,
        (word >>> 8) & 255,
        (word >>> 16) & 255,
        word >>> 24,
      ]),
    };
  }
  const list = pickColors(countShades(source), most);
  return {
    width,
    height,
    pixels: mapPixels(source, list),
    colors: Array.from({ length: list.length / 4 }, (_, i) => {
      const [r, g, b, a] = list.subarray(i * 4, i * 4 + 4);
      return Math.round(a)
        ? [
            ...[r, g, b].map((v) => Math.min(255, Math.round((v * 255) / a))),
            Math.round(a),
          ]
        : [0, 0, 0, 0];
    }),
  };
};
