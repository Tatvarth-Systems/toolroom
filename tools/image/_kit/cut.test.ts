import { describe, expect, it } from "vitest";

import { cutColors, filledArea, guessKeys, type ColorCut } from "./cut";
import { average, cutPerson, spread, studyMatte } from "./matte";

/** Paints a small picture from a function. */
const paint = (
  width: number,
  height: number,
  color: (x: number, y: number) => readonly number[],
) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a = 255] = color(x, y);
      data.set([r, g, b, a], (y * width + x) * 4);
    }
  return data;
};

const WHITE = [255, 255, 255];
const RED = [200, 0, 0];
const size = { width: 20, height: 20 };

/** A red ring on white, so that there is white inside as well. */
const ring = () =>
  paint(20, 20, (x, y) => {
    const far = Math.max(Math.abs(x - 9.5), Math.abs(y - 9.5));
    return far > 3 && far < 7 ? RED : WHITE;
  });

const cut: ColorCut = {
  keys: [{ color: "#ffffff" }],
  tolerance: 15,
  isEverywhere: false,
};

/** Reads how solid a dot is. */
const alpha = (data: Uint8ClampedArray, x: number, y: number) =>
  data[(y * 20 + x) * 4 + 3];

describe("cutting by color", () => {
  it("finds the color of the edge", () => {
    expect(guessKeys(ring(), size)).toEqual([{ color: "#ffffff" }]);
  });

  it("finds both colors of painted squares", () => {
    const squares = paint(20, 20, (x, y) =>
      (Math.floor(x / 5) + Math.floor(y / 5)) % 2 ? [204, 204, 204] : WHITE,
    );
    expect(
      guessKeys(squares, size)
        .map(({ color }) => color)
        .sort(),
    ).toEqual(["#cccccc", "#ffffff"]);
  });

  it("finds nothing when the edge is see-through already", () => {
    expect(
      guessKeys(
        paint(20, 20, () => [0, 0, 0, 0]),
        size,
      ),
    ).toEqual([]);
  });

  it("keeps what is enclosed unless told otherwise", () => {
    const data = ring();
    cutColors(data, size, cut);
    expect(alpha(data, 0, 0)).toBe(0);
    expect(alpha(data, 4, 10)).toBe(255);
    expect(alpha(data, 10, 10)).toBe(255);

    const all = ring();
    cutColors(all, size, { ...cut, isEverywhere: true });
    expect(alpha(all, 10, 10)).toBe(0);

    const picked = ring();
    cutColors(
      picked,
      size,
      {
        ...cut,
        keys: [{ color: "#ffffff", at: { x: 20, y: 20 } }],
      },
      0.5,
    );
    expect(alpha(picked, 10, 10)).toBe(0);
    expect(alpha(picked, 0, 0)).toBe(255);
  });

  it("frees mixed dots from the background", () => {
    // The column at 10 is half red and half white.
    const data = paint(20, 20, (x) =>
      x < 10 ? WHITE : x === 10 ? [228, 128, 128] : RED,
    );
    cutColors(data, size, { ...cut, tolerance: 5 });
    const at = (5 * 20 + 10) * 4;
    expect(data[at + 3]).toBeGreaterThan(110);
    expect(data[at + 3]).toBeLessThan(140);
    expect(data[at + 1]).toBeLessThan(15);
    expect(data[at]).toBeGreaterThan(185);
    expect(alpha(data, 11, 5)).toBe(255);
    expect(alpha(data, 9, 5)).toBe(0);
  });

  it("clears single specks but keeps small dots of the subject", () => {
    const data = paint(20, 20, (x, y) =>
      (x === 4 && y === 4) || (x > 10 && x < 14 && y > 10 && y < 14)
        ? RED
        : WHITE,
    );
    cutColors(data, size, cut);
    expect(alpha(data, 4, 4)).toBe(0);
    expect(alpha(data, 12, 12)).toBe(255);
  });

  it("finds the area that is left", () => {
    const data = ring();
    cutColors(data, size, cut);
    expect(filledArea(data, size)).toEqual({
      x: 3,
      y: 3,
      width: 14,
      height: 14,
    });
    expect(filledArea(new Uint8ClampedArray(1600), size)).toBeUndefined();
  });
});

describe("cutting out a person", () => {
  it("averages without darkening the edge", () => {
    const flat = new Float32Array(400).fill(7);
    expect(Math.min(...average(flat, size, 3))).toBeCloseTo(7);
  });

  it("spreads known colors over the unknown", () => {
    const values = new Float32Array(400).map((_, i) => (i % 20 ? 0 : 50));
    const weight = values.map((value) => (value ? 1 : 0));
    expect(spread(values, weight, size, 2)[19]).toBeCloseTo(50);
  });

  it("follows the photo at a larger size than the matte", () => {
    // Dark subject on the right of a light wall, four times as large as the matte.
    const large = { width: 80, height: 80 };
    const data = paint(80, 80, (x) =>
      x < 42 ? [240, 240, 240] : [30, 40, 50],
    );
    const small = paint(20, 20, (x) =>
      x < 10 ? [240, 240, 240] : x === 10 ? [135, 140, 145] : [30, 40, 50],
    );
    const matte = Uint8Array.from({ length: 400 }, (_, i) =>
      i % 20 < 10 ? 0 : i % 20 === 10 ? 128 : 255,
    );
    cutPerson(data, large, studyMatte(small, matte, size), 0);
    /** Reads how solid a dot of the middle row is. */
    const solid = (x: number) => data[(40 * 80 + x) * 4 + 3];
    expect(solid(5)).toBe(0);
    expect(solid(39)).toBeLessThan(40);
    expect(solid(44)).toBeGreaterThan(215);
    expect(solid(75)).toBe(255);
  });
});
