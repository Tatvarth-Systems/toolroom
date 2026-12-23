import { describe, expect, it } from "vitest";

import { hasWideColors, isCutOff } from "./heic";
import { isDisplayP3, turnUpright } from "./raw-pixels";

/** Writes text as bytes. */
const bytes = (text: string) =>
  Uint8Array.from(text, (letter) => letter.charCodeAt(0));

/** Makes pixels whose red value is their number: 1 2 3 above 4 5 6. */
const numbered = () => ({
  data: Uint8Array.from([1, 2, 3, 4, 5, 6].flatMap((n) => [n, 0, 0, 255])),
  width: 3,
  height: 2,
  isWide: false,
});

describe("turnUpright", () => {
  it.each([
    [1, 3, [1, 2, 3, 4, 5, 6]],
    [2, 3, [3, 2, 1, 6, 5, 4]],
    [3, 3, [6, 5, 4, 3, 2, 1]],
    [4, 3, [4, 5, 6, 1, 2, 3]],
    [5, 2, [1, 4, 2, 5, 3, 6]],
    [6, 2, [4, 1, 5, 2, 6, 3]],
    [7, 2, [6, 3, 5, 2, 4, 1]],
    [8, 2, [3, 6, 2, 5, 1, 4]],
    [99, 3, [1, 2, 3, 4, 5, 6]],
  ])("follows orientation %i", (orientation, width, order) => {
    const turned = turnUpright(numbered(), orientation);
    expect(turned.width).toBe(width);
    expect([...turned.data].filter((_, i) => i % 4 === 0)).toEqual(order);
  });
});

describe("wide colors", () => {
  it("are found by the name of the profile", () => {
    expect(isDisplayP3(bytes("desc Display P3"))).toBe(true);
    expect(isDisplayP3(bytes([..."\0Display P3"].join("\0")))).toBe(true);
    expect(isDisplayP3(bytes("sRGB IEC61966-2.1"))).toBe(false);
  });

  it("are found in both kinds of color notes of a HEIC", () => {
    expect(hasWideColors(bytes("ftypheic....colrprof..Display P3"))).toBe(true);
    expect(hasWideColors(bytes("colrnclx\0\x0c\0\x0d"))).toBe(true);
    expect(hasWideColors(bytes("colrnclx\0\x01\0\x0d"))).toBe(false);
    expect(hasWideColors(bytes("no notes"))).toBe(false);
  });
});

describe("isCutOff", () => {
  const whole = bytes("\0\0\0\x0cftypheic\0\0\0\x0amdatxy");

  it("accepts a whole file and one whose last box is open", () => {
    expect(isCutOff(whole)).toBe(false);
    expect(isCutOff(bytes("\0\0\0\x0cftypheic\0\0\0\0mdatxyz"))).toBe(false);
  });

  it("notices a missing end", () => {
    expect(isCutOff(whole.subarray(0, -1))).toBe(true);
    expect(isCutOff(whole.subarray(0, 10))).toBe(true);
    expect(isCutOff(bytes("\0\0\0\x01mdat\0\0"))).toBe(true);
  });
});
