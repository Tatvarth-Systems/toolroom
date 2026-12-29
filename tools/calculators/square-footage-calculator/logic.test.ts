import { afterEach, describe, expect, it } from "vitest";

import { setNumberLocale } from "@/lib/money";

import { areaRows, withExtra } from "./logic";

const SQ_FT = 0.3048 ** 2;

afterEach(() => setNumberLocale("en-IN"));

describe("areaRows", () => {
  it("writes a 12 × 12 room as the FAQ does", () => {
    expect(areaRows(144 * SQ_FT)).toEqual([
      { label: "Square feet", value: "144 sq ft" },
      { label: "Square yards", value: "16 sq yd" },
      { label: "Square metres", value: "13.38 sq m" },
      { label: "Square inches", value: "20,736 sq in" },
    ]);
  });

  it("adds acres for land", () => {
    setNumberLocale("en-US");
    expect(areaRows(43_560 * SQ_FT)).toContainEqual({
      label: "Acres",
      value: "1 acre",
    });
  });

  it("adds an allowance", () => expect(withExtra(200, 10)).toBeCloseTo(220, 8));
});
