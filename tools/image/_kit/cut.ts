import { parseColor } from "@/lib/color";

import type { Point } from "./marks";
import type { Rect, Size } from "./size-plan";

/** A color to take away. */
export type Key = {
  color: string;
  /** Where it was picked, in pixels of the picture. Without a place it starts at the edges. */
  at?: Point;
};

/** How to find the background by its color. */
export type ColorCut = {
  keys: readonly Key[];
  /** From 0 to 100; more takes shades away that are further off. */
  tolerance: number;
  /** Takes the colors away in the whole picture, not only where they connect to the edge or a picked place. */
  isEverywhere: boolean;
};

/** Reads a HEX color as three numbers up to 255. */
const channelsOf = (hex: string): [number, number, number] => {
  const { r, g, b } = parseColor(hex) ?? { r: 1, g: 1, b: 1 };
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
};

/** Writes three numbers up to 255 as a HEX color. */
export const toHex = (channels: readonly number[]): string =>
  `#${channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

/** Tells how far a dot is from a color, by the channel that differs most. */
const farFrom = (
  data: Uint8ClampedArray,
  at: number,
  [r, g, b]: readonly [number, number, number],
): number =>
  Math.max(
    Math.abs(data[at] - r),
    Math.abs(data[at + 1] - g),
    Math.abs(data[at + 2] - b),
  );

/** Shades that count as one color when the edge of a picture is looked at. */
const ALIKE = 24;

/** Finds the colors that make up most of the edge of a picture; two for a pattern of squares. */
export const guessKeys = (
  data: Uint8ClampedArray,
  { width, height }: Size,
): Key[] => {
  const groups: {
    first: [number, number, number];
    sum: number[];
    count: number;
  }[] = [];
  let seen = 0;
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      if (x && y && x < width - 1 && y < height - 1) {
        x = width - 2;
        continue;
      }
      const at = (y * width + x) * 4;
      if (data[at + 3] < 128) continue;
      seen += 1;
      let group = groups.find(({ first }) => farFrom(data, at, first) <= ALIKE);
      if (!group) {
        group = {
          first: [data[at], data[at + 1], data[at + 2]],
          sum: [0, 0, 0],
          count: 0,
        };
        groups.push(group);
      }
      for (let c = 0; c < 3; c += 1) group.sum[c] += data[at + c];
      group.count += 1;
    }
  return groups
    .sort((a, b) => b.count - a.count)
    .filter(({ count }, index) => !index || (index < 3 && count > seen * 0.2))
    .map(({ sum, count }) => ({
      color: toHex(sum.map((value) => value / count)),
    }));
};

/** Dots beside the border of the background in which its color can be mixed with that of the subject. */
const MIXED = 2;

/** Most dots of a speck, which JPG files have around letters. The dot of an i in the smallest text is larger. */
const SPECK = 6;

/** Takes away the few dots that stand alone in the background. */
const clearSpecks = (gone: Uint8Array, width: number): void => {
  const seen = new Uint8Array(gone.length);
  for (let first = 0; first < gone.length; first += 1) {
    if (gone[first] || seen[first]) continue;
    seen[first] = 1;
    const part = [first];
    // Large parts are followed as well, so that none of their dots is looked at twice.
    const pile = [first];
    while (pile.length) {
      const i = pile.pop()!;
      const x = i % width;
      for (const next of [
        x ? i - 1 : -1,
        x < width - 1 ? i + 1 : -1,
        i - width,
        i + width,
      ])
        if (next >= 0 && next < gone.length && !gone[next] && !seen[next]) {
          seen[next] = 1;
          pile.push(next);
          if (part.length <= SPECK) part.push(next);
        }
    }
    if (part.length <= SPECK) for (const i of part) gone[i] = 1;
  }
};

/** Makes colors see-through in place. Dots on the border are freed from the color that shines through them. */
export const cutColors = (
  data: Uint8ClampedArray,
  { width, height }: Size,
  { keys, tolerance, isEverywhere }: ColorCut,
  /** How much smaller than the real picture this one is. */
  scale = 1,
): void => {
  if (!keys.length) return;
  const colors = keys.map(({ color }) => channelsOf(color));
  const limit = tolerance * 1.6;
  /** Gives the closest of the colors. */
  const nearest = (at: number): number => {
    let best = 0;
    for (let k = 1; k < colors.length; k += 1)
      if (farFrom(data, at, colors[k]) < farFrom(data, at, colors[best]))
        best = k;
    return best;
  };
  /** Tells whether a dot belongs to the background when it is reached. */
  const matches = (i: number): boolean =>
    data[i * 4 + 3] < 8 ||
    colors.some((color) => farFrom(data, i * 4, color) <= limit);

  const gone = new Uint8Array(width * height);
  if (isEverywhere)
    for (let i = 0; i < gone.length; i += 1) gone[i] = matches(i) ? 1 : 0;
  else {
    // Every dot is put on the pile at most once.
    const pile = new Int32Array(gone.length);
    let count = 0;
    /** Takes a dot away and remembers to look at its neighbors. */
    const reach = (i: number) => {
      if (gone[i] || !matches(i)) return;
      gone[i] = 1;
      pile[count++] = i;
    };
    if (keys.some(({ at }) => !at)) {
      for (let x = 0; x < width; x += 1) {
        reach(x);
        reach((height - 1) * width + x);
      }
      for (let y = 0; y < height; y += 1) {
        reach(y * width);
        reach(y * width + width - 1);
      }
    }
    for (const { at } of keys)
      if (at)
        reach(
          Math.min(height - 1, Math.max(0, Math.floor(at.y * scale))) * width +
            Math.min(width - 1, Math.max(0, Math.floor(at.x * scale))),
        );
    while (count) {
      const i = pile[--count];
      const x = i % width;
      if (x) reach(i - 1);
      if (x < width - 1) reach(i + 1);
      if (i >= width) reach(i - width);
      if (i < gone.length - width) reach(i + width);
    }
  }

  clearSpecks(gone, width);

  /** Runs through the dots around one. */
  const around = (i: number, visit: (other: number) => void) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    const right = Math.min(width - 1, x + MIXED);
    const down = Math.min(height - 1, y + MIXED);
    for (let v = Math.max(0, y - MIXED); v <= down; v += 1)
      for (let u = Math.max(0, x - MIXED); u <= right; u += 1)
        visit(v * width + u);
  };
  const isBorder = new Uint8Array(gone.length);
  /** Marks the dots around one. */
  const mark = (i: number) =>
    around(i, (other) => {
      isBorder[other] = 1;
    });
  for (let i = 0; i < gone.length; i += 1) {
    if (i % width < width - 1 && gone[i] !== gone[i + 1]) mark(i);
    if (i < gone.length - width && gone[i] !== gone[i + width]) mark(i);
  }
  const before = new Uint8ClampedArray(data);
  const noise = limit / 2;
  for (let i = 0; i < gone.length; i += 1) {
    const at = i * 4;
    if (!isBorder[i]) {
      if (gone[i]) data[at + 3] = 0;
      continue;
    }
    const key = colors[nearest(at)];
    // The subject itself is the dot nearby that differs most from the background.
    let most = 0;
    around(i, (other) => {
      if (!gone[other]) most = Math.max(most, farFrom(before, other * 4, key));
    });
    if (most <= limit) {
      if (gone[i]) data[at + 3] = 0;
      continue;
    }
    const far = farFrom(before, at, key);
    // Weak traces go completely, but the color is worked out from the real share.
    const share = Math.min(1, Math.max(0, (far - noise) / (most - noise)));
    data[at + 3] = before[at + 3] * share;
    if (share > 0 && far < most)
      for (let c = 0; c < 3; c += 1)
        data[at + c] = key[c] + ((before[at + c] - key[c]) * most) / far;
  }
};

/** Finds the area that holds everything that isn't see-through. */
export const filledArea = (
  data: Uint8ClampedArray,
  { width, height }: Size,
): Rect | undefined => {
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1)
      if (data[(y * width + x) * 4 + 3] > 8) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
  return right < 0
    ? undefined
    : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
};
