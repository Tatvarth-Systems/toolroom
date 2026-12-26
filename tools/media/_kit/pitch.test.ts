import { describe, expect, it } from "vitest";

import { findPitch, hertzToNote, nameNote, noteToHertz } from "./pitch";

const RATE = 48000;

/** Makes a plucked string: a tone with overtones and some noise. */
const pluck = (hertz: number, overtones = [0.3, 1, 0.6, 0.4, 0.2]) => {
  let seed = 3;
  return Float32Array.from({ length: 8192 }, (_, index) => {
    seed = (seed * 16807) % 2147483647;
    return overtones.reduce(
      (sum, loud, place) =>
        sum +
        0.2 *
          loud *
          Math.sin((2 * Math.PI * hertz * (place + 1) * index) / RATE + place),
      (seed / 2147483647 - 0.5) * 0.01,
    );
  });
};

describe("notes", () => {
  it("names keys and gives their pitch", () => {
    expect(nameNote(69)).toBe("A4");
    expect(nameNote(60)).toBe("C4");
    expect(nameNote(23)).toBe("B0");
    expect(noteToHertz(69)).toBe(440);
    expect(noteToHertz(60, 432)).toBeCloseTo(256.87, 2);
    expect(hertzToNote(466.16)).toBeCloseTo(70, 3);
  });
});

describe("findPitch", () => {
  it("finds every note from a bass to a piccolo within a cent", () => {
    for (let note = 23; note <= 108; note += 1) {
      const hertz = noteToHertz(note) * 1.007;
      const found = findPitch(pluck(hertz), RATE);
      expect(found, nameNote(note)).toBeDefined();
      expect(
        Math.abs(1200 * Math.log2(found! / hertz)),
        nameNote(note),
      ).toBeLessThan(1);
    }
  });

  it("finds a low string whose lowest tone a small microphone doesn't hear", () => {
    const found = findPitch(pluck(82.41, [0, 1, 0.8, 0.6, 0.5]), RATE);
    expect(found).toBeCloseTo(82.41, 1);
  });

  it("finds nothing in noise and silence", () => {
    let seed = 5;
    const noise = Float32Array.from({ length: 8192 }, () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    });
    expect(findPitch(noise, RATE)).toBeUndefined();
    expect(findPitch(new Float32Array(8192), RATE)).toBeUndefined();
  });
});
