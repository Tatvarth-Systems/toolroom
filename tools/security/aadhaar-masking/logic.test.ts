import { expect, it } from "vitest";

import { coverFor, PARTS } from "./logic";

it("places every cover inside pictures of any shape", () => {
  for (const [width, height] of [
    [4000, 3000],
    [1080, 2400],
    [3000, 400],
  ])
    for (const { id } of PARTS) {
      const cover = coverFor(id, width, height);
      expect(cover.x).toBeGreaterThanOrEqual(0);
      expect(cover.x + cover.width).toBeLessThanOrEqual(width);
      expect(cover.y + cover.height).toBeLessThanOrEqual(height);
      expect(cover.style).toBe("black");
    }
});

it("writes 8 crosses for the number and 16 for the Virtual ID", () => {
  const crosses = PARTS.map(({ text }) => text?.match(/X/g)?.length ?? 0);
  expect(crosses).toEqual([8, 16, 0]);
});
