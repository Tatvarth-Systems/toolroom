import { describe, expect, it } from "vitest";

import { applyEffect, EFFECTS, startEffect, type Effect } from "./effects";

const size = { width: 120, height: 80 };

/** Makes a picture that goes from dark to light, with half of it see-through at the bottom. */
const makePicture = (): Uint8ClampedArray =>
  Uint8ClampedArray.from({ length: size.width * size.height * 4 }, (_, i) => {
    const x = (i >> 2) % size.width;
    const y = Math.floor((i >> 2) / size.width);
    return i % 4 === 3 ? (y > 60 ? 0 : 255) : (x * 255) / (size.width - 1);
  });

/** Gives an effect by its name with some settings changed. */
const effect = (kind: Effect["kind"], more: Partial<Effect> = {}): Effect => ({
  ...startEffect(EFFECTS.find((info) => info.kind === kind)!),
  ...more,
});

/** Lists the different colors of a picture. */
const colorsOf = (data: Uint8ClampedArray): Set<string> => {
  const found = new Set<string>();
  for (let i = 0; i < data.length; i += 4)
    found.add([...data.subarray(i, i + 3)].join());
  return found;
};

describe("effects", () => {
  it("change every picture but never what is see-through", () => {
    for (const info of EFFECTS)
      for (const extra of [false, true]) {
        const data = makePicture();
        applyEffect(data, size, { ...startEffect(info), extra });
        const before = makePicture();
        expect(data, info.kind).not.toEqual(before);
        for (let i = 3; i < data.length; i += 4)
          expect(data[i]).toBe(before[i]);
      }
  });

  it("change nothing without strength", () => {
    for (const info of EFFECTS) {
      const data = makePicture();
      applyEffect(data, size, { ...startEffect(info), strength: 0 });
      expect(data).toEqual(makePicture());
    }
  });

  it("use only two colors on a retro screen", () => {
    const data = makePicture();
    applyEffect(
      data,
      size,
      effect("dither", { dark: "#000000", light: "#ff8000" }),
    );
    expect(colorsOf(data)).toEqual(new Set(["0,0,0", "255,128,0"]));
  });

  it("go from the dark to the light color in a duotone", () => {
    const data = makePicture();
    applyEffect(
      data,
      size,
      effect("duotone", { dark: "#102030", light: "#f0e0d0" }),
    );
    expect([...data.subarray(0, 3)]).toEqual([16, 32, 48]);
    const end = (size.width - 1) * 4;
    expect([...data.subarray(end, end + 3)]).toEqual([240, 224, 208]);
  });

  it("print more ink where a picture is darker", () => {
    /** Counts the ink on a picture of one gray. */
    const inkOn = (gray: number) => {
      const data = new Uint8ClampedArray(size.width * size.height * 4).fill(
        gray,
      );
      applyEffect(data, size, effect("halftone", { dark: "#000000" }));
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += 255 - data[i];
      return sum / 255 / (size.width * size.height);
    };
    const [none, some, half, most] = [255, 190, 128, 0].map(inkOn);
    expect(none).toBeLessThan(0.02);
    expect(some).toBeGreaterThan(none);
    expect(half).toBeGreaterThan(some);
    expect(most).toBeGreaterThan(0.97);
  });

  it("work on the smallest picture", () => {
    for (const info of EFFECTS) {
      const data = Uint8ClampedArray.of(10, 20, 30, 255);
      applyEffect(data, { width: 1, height: 1 }, startEffect(info));
      expect(data[3]).toBe(255);
    }
  });
});
