import { expect, it } from "vitest";

import { boxFromView } from "./placement";

const box = { x: 10, y: 20, width: 100, height: 200 };
const leftHalf = { left: 0, top: 0, right: 0.5, bottom: 1 };

it.each([
  [0, { x: 10, y: 20, width: 50, height: 200 }],
  // Turned clockwise, the lower edge of the page is on the left.
  [90, { x: 10, y: 20, width: 100, height: 100 }],
  [180, { x: 60, y: 20, width: 50, height: 200 }],
  [270, { x: 10, y: 120, width: 100, height: 100 }],
])("finds the left half of a page turned by %i", (turn, expected) => {
  expect(boxFromView(box, turn, leftHalf)).toEqual(expected);
});

it("finds a strip at the top", () => {
  expect(
    boxFromView(box, 0, { left: 0, top: 0, right: 1, bottom: 0.25 }),
  ).toEqual({ x: 10, y: 170, width: 100, height: 50 });
});
