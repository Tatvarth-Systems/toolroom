import { describe, expect, it } from "vitest";

import {
  compare,
  decide,
  multiply,
  readDecimal,
  roundDecimal,
  toBinary,
  writeDecimal,
  type Rounding,
} from "./logic";

/** Reads a figure that is known to be fine. */
const of = (text: string) => readDecimal(text)!;

/** Rounds a figure written as text. */
const round = (text: string, places: number, rounding: Rounding) =>
  writeDecimal(roundDecimal(of(text), places, rounding));

describe("USP General Notices 7.20, table of examples", () => {
  it.each([
    ["98.0", "min", "97.96", "98.0", true],
    ["98.0", "min", "97.92", "97.9", false],
    ["98.0", "min", "97.95", "98.0", true],
    ["101.5", "max", "101.55", "101.6", false],
    ["101.5", "max", "101.46", "101.5", true],
    ["101.5", "max", "101.45", "101.5", true],
    ["0.02", "max", "0.025", "0.03", false],
    ["0.02", "max", "0.015", "0.02", true],
    ["0.02", "max", "0.027", "0.03", false],
    ["3", "max", "3.5", "4", false],
    ["3", "max", "3.4", "3", true],
    ["3", "max", "2.5", "3", true],
  ])("limit %s %s: %s becomes %s", (limit, side, value, rounded, isFine) => {
    const bound = of(limit);
    const result = roundDecimal(of(value), bound.places, "up");
    expect(writeDecimal(result)).toBe(rounded);
    const outcome = decide(
      result,
      side === "min" ? { lower: bound } : { upper: bound },
    );
    expect(outcome === "pass").toBe(isFine);
  });
});

describe("roundDecimal", () => {
  it("rounds an exact 5 to the even digit, as IS 2 and ASTM E29 do", () => {
    expect(round("8.65", 1, "even")).toBe("8.6");
    expect(round("8.651", 1, "even")).toBe("8.7");
    expect(round("8.75", 1, "even")).toBe("8.8");
    expect(round("-2.5", 0, "even")).toBe("−2");
    expect(round("-2.5", 0, "up")).toBe("−3");
  });

  it("isn't fooled by figures a computer can't hold exactly", () => {
    expect(round("1.005", 2, "up")).toBe("1.01");
    expect(round("7", 2, "up")).toBe("7.00");
    expect(round("7.123", 1, "none")).toBe("7.123");
  });
});

describe("readDecimal", () => {
  it("keeps the places and reads groups", () => {
    expect(of("1,25,000.50")).toEqual({ units: BigInt(12500050), places: 2 });
    expect(of(".5 %")).toEqual({ units: BigInt(5), places: 1 });
    for (const text of ["", ".", "<0.1", "1,2", "1e5", "abc"])
      expect(readDecimal(text), text).toBeUndefined();
  });
});

describe("decide with a guard band", () => {
  const limits = { upper: of("10"), guard: of("0.5") };

  it("follows ILAC-G8, 4.2.3", () => {
    expect(decide(of("9.5"), limits)).toBe("pass");
    expect(decide(of("9.6"), limits)).toBe("conditional-pass");
    expect(decide(of("10"), limits)).toBe("conditional-pass");
    expect(decide(of("10.5"), limits)).toBe("conditional-fail");
    expect(decide(of("10.51"), limits)).toBe("fail");
    expect(toBinary(decide(of("9.6"), limits))).toBe("fail");
  });

  it("works on both sides", () => {
    const both = { lower: of("6.5"), upper: of("8.5"), guard: of("0.2") };
    expect(decide(of("6.7"), both)).toBe("pass");
    expect(decide(of("6.69"), both)).toBe("conditional-pass");
    expect(decide(of("6.4"), both)).toBe("conditional-fail");
    expect(decide(of("6.2"), both)).toBe("fail");
  });

  it("multiplies U exactly", () => {
    expect(compare(multiply(of("0.83"), of("0.3")), of("0.249"))).toBe(0);
  });
});
