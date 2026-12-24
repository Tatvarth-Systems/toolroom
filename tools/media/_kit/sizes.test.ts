import { describe, expect, it } from "vitest";

import { evenSize, fitInside, toShortSide } from "./sizes";

describe("video sizes", () => {
  it("are always even", () => {
    expect(evenSize({ width: 853, height: 481 })).toEqual({
      width: 854,
      height: 482,
    });
    expect(evenSize({ width: 1, height: 1 })).toEqual({ width: 2, height: 2 });
  });

  it("are named after the shorter side, also for upright videos", () => {
    const wide = { width: 3840, height: 2160 };
    expect(toShortSide(wide, 1080)).toEqual({ width: 1920, height: 1080 });
    expect(toShortSide({ width: 2160, height: 3840 }, 480)).toEqual({
      width: 480,
      height: 854,
    });
  });

  it("fit into a box of another shape", () => {
    expect(
      fitInside({ width: 1920, height: 1080 }, { width: 1080, height: 1920 }),
    ).toEqual({ width: 1080, height: 608 });
  });
});
