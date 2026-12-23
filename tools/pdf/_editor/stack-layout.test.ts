import { expect, it } from "vitest";

import { layOutPages, pageAt } from "./stack-layout";

const PAGE = { width: 100, height: 200 };

it("puts pages below each other at one scale", () => {
  const { scale, tops, height } = layOutPages(
    [PAGE, { width: 200, height: 100 }, PAGE],
    432,
    1,
  );
  expect(scale).toBe(2);
  expect(tops).toEqual([16, 432, 648]);
  expect(height).toBe(1064);
});

it("makes pages larger when zoomed", () => {
  expect(layOutPages([PAGE], 232, 1.5)).toMatchObject({
    scale: 3,
    width: 332,
  });
});

it.each([
  [0, 0],
  [431, 0],
  [432, 1],
  [5000, 2],
])("finds the page at %i", (height, page) => {
  expect(pageAt([16, 432, 648], height)).toBe(page);
});
