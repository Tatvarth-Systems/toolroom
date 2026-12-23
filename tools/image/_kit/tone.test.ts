import { describe, expect, it } from "vitest";

import { applyTone, LOOKS, PLAIN_TONE, suggestTone, type Tone } from "./tone";

const size = { width: 256, height: 3 };

/** Makes three rows of gray from black to white. */
const ramp = () =>
  Uint8ClampedArray.from({ length: 256 * 3 * 4 }, (_, i) =>
    i % 4 === 3 ? 255 : Math.floor(i / 4) % 256,
  );
/** Applies some changes to the ramp and gives the middle row of one channel. */
const row = (change: Partial<Tone>, channel = 0) => {
  const data = ramp();
  applyTone(data, size, { ...PLAIN_TONE, ...change });
  return Array.from({ length: 256 }, (_, x) => data[(256 + x) * 4 + channel]);
};

describe("applyTone", () => {
  it("leaves the picture alone at zero", () => {
    const data = ramp();
    applyTone(data, size, PLAIN_TONE);
    expect(data).toEqual(ramp());
  });

  it("never lets a darker tone overtake a lighter one", () => {
    for (const key of [
      "brightness",
      "contrast",
      "highlights",
      "shadows",
      "warmth",
    ] as const)
      for (const amount of [-100, -50, 50, 100]) {
        const values = row({ [key]: amount });
        for (let i = 1; i < 256; i += 1)
          expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
      }
  });

  it("moves tones the way the names say", () => {
    expect(row({ brightness: 40 })[100]).toBeGreaterThan(110);
    expect(row({ brightness: 100 })[0]).toBe(0);
    expect(row({ contrast: 50 })[60]).toBeLessThan(50);
    expect(row({ contrast: 50 })[200]).toBeGreaterThan(210);
    const shadows = row({ shadows: 100 });
    expect(shadows[60]).toBeGreaterThan(85);
    expect(Math.abs(shadows[230] - 230)).toBeLessThan(4);
    const highlights = row({ highlights: -100 });
    expect(highlights[200]).toBeLessThan(175);
    expect(Math.abs(highlights[25] - 25)).toBeLessThan(4);
    expect(row({ warmth: 60 }, 0)[128]).toBeGreaterThan(
      row({ warmth: 60 }, 2)[128],
    );
    expect(row({ fade: 100 })[0]).toBeGreaterThan(30);
  });

  it("takes all color away and leaves see-through dots see-through", () => {
    const data = Uint8ClampedArray.from([200, 40, 90, 128]);
    applyTone(
      data,
      { width: 1, height: 1 },
      {
        ...PLAIN_TONE,
        saturation: -100,
      },
    );
    expect(data[0]).toBe(data[1]);
    expect(data[1]).toBe(data[2]);
    expect(data[3]).toBe(128);
  });

  it("darkens the corners and not the middle", () => {
    const square = { width: 21, height: 21 };
    const data = new Uint8ClampedArray(21 * 21 * 4).fill(200);
    applyTone(data, square, { ...PLAIN_TONE, vignette: 100 });
    expect(data[0]).toBeLessThan(80);
    expect(data[(10 * 21 + 10) * 4]).toBe(200);
  });

  it("sharpens an edge and leaves flat areas", () => {
    const line = { width: 20, height: 5 };
    const data = Uint8ClampedArray.from({ length: 400 }, (_, i) =>
      i % 4 === 3 ? 255 : Math.floor(i / 4) % 20 < 10 ? 80 : 160,
    );
    applyTone(data, line, { ...PLAIN_TONE, sharpness: 100 });
    expect(data[(40 + 2) * 4]).toBe(80);
    expect(data[(40 + 9) * 4]).toBeLessThan(80);
    expect(data[(40 + 10) * 4]).toBeGreaterThan(160);
  });
});

describe("suggestTone", () => {
  /** Makes gray dots between two tones. */
  const grays = (low: number, high: number) =>
    Uint8ClampedArray.from({ length: 4000 }, (_, i) =>
      i % 4 === 3 ? 255 : low + ((high - low) * Math.floor(i / 4)) / 1000,
    );

  it("brightens a dark photo and adds contrast to a flat one", () => {
    expect(suggestTone(grays(5, 90)).brightness).toBeGreaterThan(25);
    expect(suggestTone(grays(100, 160)).contrast).toBeGreaterThan(20);
  });

  it("hardly touches a good one, and survives an empty one", () => {
    const good = suggestTone(grays(0, 255));
    expect(Math.abs(good.brightness)).toBeLessThan(12);
    expect(good.contrast).toBeLessThan(8);
    expect(suggestTone(new Uint8ClampedArray(8))).toEqual({
      brightness: 0,
      contrast: 0,
    });
  });
});

it("looks have their own names", () => {
  expect(new Set(LOOKS.map(({ name }) => name)).size).toBe(LOOKS.length);
});
