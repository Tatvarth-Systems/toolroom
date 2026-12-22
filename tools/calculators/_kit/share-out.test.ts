import { describe, expect, it } from "vitest";

import { shareOut } from "./share-out";

describe("shareOut", () => {
  it("always adds up to the total", () => {
    expect(shareOut(100, [1, 1, 1])).toEqual([33.34, 33.33, 33.33]);
    expect(shareOut(0.05, [1, 1, 1])).toEqual([0.02, 0.02, 0.01]);
    for (const total of [999.99, 1234.56, 0.01])
      expect(
        shareOut(total, [3, 1, 4, 1, 5]).reduce((sum, share) => sum + share, 0),
      ).toBeCloseTo(total, 8);
  });

  it("follows the weights", () => {
    expect(shareOut(900, [1, 2, 0])).toEqual([300, 600, 0]);
    expect(shareOut(10, [0, 0])).toEqual([0, 0]);
  });
});
