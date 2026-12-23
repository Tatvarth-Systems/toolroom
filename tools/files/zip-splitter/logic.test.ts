import { describe, expect, it } from "vitest";

import { readLimit } from "./limits";
import { planParts } from "./plan";

describe("planParts", () => {
  it("uses as few parts as it can", () => {
    expect(planParts([6, 6, 4, 4], 10, false)).toEqual({
      parts: [
        [0, 2],
        [1, 3],
      ],
      tooLarge: [],
    });
  });

  it("fills one part after another when the order stays", () => {
    expect(planParts([6, 6, 4, 4], 10, true).parts).toEqual([[0], [1, 2], [3]]);
  });

  it("names files that fit nowhere", () => {
    expect(planParts([20, 3], 10, true)).toEqual({
      parts: [[1]],
      tooLarge: [0],
    });
  });

  it("copes with nothing", () => {
    expect(planParts([], 10, false)).toEqual({ parts: [], tooLarge: [] });
  });
});

describe("readLimit", () => {
  it("reads presets and typed sizes", () => {
    expect(readLimit("email", "")).toEqual({ ok: true, value: 18_000_000 });
    expect(readLimit("5", "")).toEqual({ ok: true, value: 5_000_000 });
    expect(readLimit("custom", "2,5")).toEqual({ ok: true, value: 2_500_000 });
  });

  it("refuses sizes that make no sense", () => {
    for (const text of ["", "0", "-3", "abc", "Infinity"])
      expect(readLimit("custom", text).ok).toBe(false);
  });
});
