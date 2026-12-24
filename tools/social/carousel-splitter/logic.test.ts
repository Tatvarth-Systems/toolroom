import { describe, expect, it } from "vitest";

import { bestCount, MOST_SLIDES, SLIDES } from "./logic";

const [PORTRAIT, , SQUARE] = SLIDES;

describe("bestCount", () => {
  it("fits the picture", () => {
    expect(bestCount({ width: 4000, height: 1000 }, SQUARE)).toBe(4);
    expect(bestCount({ width: 3000, height: 2000 }, PORTRAIT)).toBe(2);
    expect(bestCount({ width: 2900, height: 1000 }, SQUARE)).toBe(3);
  });

  it("never gives a single slide, or more than a post can hold", () => {
    expect(bestCount({ width: 1000, height: 3000 }, SQUARE)).toBe(2);
    expect(bestCount({ width: 90_000, height: 1000 }, SQUARE)).toBe(
      MOST_SLIDES,
    );
  });
});
