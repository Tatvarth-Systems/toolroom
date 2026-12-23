import { describe, expect, it } from "vitest";

import { clearPaper } from "./clear-paper";
import { findSignLines } from "./sign-lines";

/** Makes a photo of paper that is darker on the right, with a stroke across. */
const makePhoto = (stroke = 60) => {
  const [width, height] = [200, 100];
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) {
      const paper = 240 - x * 0.5;
      const isInk = y >= 48 && y < 52 && x >= 20 && x < 180;
      const shade = isInk ? stroke * (paper / 240) : paper;
      data.set([shade, shade, shade, 255], (y * width + x) * 4);
    }
  return { data, width, height };
};

describe("clearPaper", () => {
  it("keeps the stroke and clears uneven paper", () => {
    const made = clearPaper(makePhoto(), 0.5, [0, 0, 200])!;
    expect(made.width).toBe(168);
    expect(made.height).toBe(12);
    /** Reads one dot of the result. */
    const dot = (x: number, y: number) => [
      ...made.data.slice(
        (y * made.width + x) * 4,
        (y * made.width + x) * 4 + 4,
      ),
    ];
    expect(dot(10, 6)).toEqual([0, 0, 200, 255]);
    expect(dot(150, 6)).toEqual([0, 0, 200, 255]);
    expect(dot(10, 0)[3]).toBe(0);
    expect(dot(160, 0)[3]).toBe(0);
  });

  it("finds nothing on empty paper", () => {
    expect(clearPaper(makePhoto(240), 0.5, [0, 0, 0])).toBeUndefined();
  });
});

describe("findSignLines", () => {
  it.each([
    ["Signature", true],
    ["Signature of applicant:", true],
    ["Sign here", true],
    ["Authorised Signatory", true],
    ["हस्ताक्षर", true],
    ["This design is significant", false],
    [
      "The signature of this long agreement was discussed at the meeting in spring",
      false,
    ],
  ])("reads %s", (text, expected) => {
    expect(findSignLines([text])).toBe(expected);
  });
});
