import { describe, expect, it } from "vitest";

import {
  areaOf,
  BLANK_SURFACE,
  convertSurface,
  inSquare,
  readSurface,
  totalArea,
  type Surface,
} from "./areas";
import { convertLength, parseFeetInches, readLength } from "./lengths";

/** Reads a surface in feet and gives its square feet. */
const feetOf = (surface: Partial<Surface>) => {
  const { area } = readSurface({ ...BLANK_SURFACE, ...surface }, "ft");
  return area === undefined ? undefined : inSquare(area, "ft");
};

describe("feet and inches", () => {
  it.each([
    ["12' 6\"", 12.5],
    ["12'6", 12.5],
    ["12’ 6”", 12.5],
    ["12 ft 6 in", 12.5],
    ["12ft", 12],
    ["12' 6 1/2\"", 12.541667],
    ["12' 1/2\"", 12.041667],
    ["5.5 feet", 5.5],
  ])("reads %s", (text, feet) =>
    expect(parseFeetInches(text)).toBeCloseTo(feet, 5),
  );

  it.each(["12", "12.5", "12' 13\"", '6"', "twelve", "12' 1/0"])(
    "leaves %s to the plain reader",
    (text) => expect(parseFeetInches(text)).toBeUndefined(),
  );

  it("reads lengths in metres and refuses zero", () => {
    expect(readLength("12' 6\"", "ft").value).toBeCloseTo(3.81, 8);
    expect(readLength("250", "cm").value).toBeCloseTo(2.5, 8);
    expect(readLength("0", "ft").error).toBe("Must be more than 0");
    expect(readLength("12' 13\"", "ft").error).toBe("Write it like 12' 6\"");
    expect(readLength("12' 13", "ft").value).toBeUndefined();
    expect(readLength("5' 3", "m").error).toBe("Enter a number");
    expect(readLength("", "ft")).toEqual({ error: undefined });
  });

  it("converts what was typed and leaves the rest alone", () => {
    expect(convertLength("12' 6\"", "ft", "in")).toBe("150");
    expect(convertLength("10", "ft", "m")).toBe("3.048");
    expect(convertLength("abc", "ft", "m")).toBe("abc");
    expect(convertLength("", "ft", "m")).toBe("");
    expect(
      convertSurface({ ...BLANK_SURFACE, a: "3", b: "6" }, "ft", "yd"),
    ).toEqual({ a: "1", b: "2", c: "" });
  });
});

describe("surfaces", () => {
  it("matches the room in the article", () => {
    expect(feetOf({ a: "14' 6\"", b: "12" })).toBeCloseTo(174, 8);
    expect(feetOf({ a: "8", b: "5" })).toBeCloseTo(40, 8);
  });

  it("knows every shape", () => {
    expect(areaOf("triangle", 6, 4)).toBe(12);
    expect(areaOf("circle", 2)).toBeCloseTo(Math.PI, 8);
    expect(areaOf("trapezoid", 8, 4, 3)).toBe(18);
  });

  it("takes areas away and multiplies copies", () => {
    expect(feetOf({ a: "2", b: "3", count: "4", minus: true })).toBeCloseTo(
      -24,
      8,
    );
  });

  it("adds complete surfaces, and nothing while one is wrong", () => {
    /** Reads several surfaces in metres. */
    const total = (...surfaces: Partial<Surface>[]) =>
      totalArea(
        surfaces.map((surface) =>
          readSurface({ ...BLANK_SURFACE, ...surface }, "m"),
        ),
      );
    expect(total({ a: "4", b: "5" }, { a: "3" })).toBe(20);
    expect(total({ a: "4", b: "5" }, { a: "x", b: "1" })).toBeUndefined();
    expect(total({})).toBeUndefined();
  });
});
