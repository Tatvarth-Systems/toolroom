import { expect, it } from "vitest";

import { growView, inkBounds, joinViews } from "./ink-bounds";
import { WHOLE } from "./placement";

/** Makes an off-white page with dark boxes, given in dots. */
const drawBoxes = (...boxes: [number, number, number, number][]) => {
  const [width, height] = [100, 200];
  const data = new Uint8ClampedArray(width * height * 4).fill(245);
  for (const [left, top, right, bottom] of boxes)
    for (let y = top; y < bottom; y += 1)
      for (let x = left; x < right; x += 1)
        data.fill(20, (y * width + x) * 4, (y * width + x) * 4 + 3);
  return { data, width, height };
};

it("finds the printed area and passes over single specks", () => {
  const page = drawBoxes([20, 40, 60, 80], [95, 190, 96, 191]);
  expect(inkBounds(page, [WHOLE])).toEqual([
    { left: 0.2, top: 0.2, right: 0.6, bottom: 0.4 },
  ]);
});

it("counts a line that is one dot thick, but not dust", () => {
  const page = drawBoxes([20, 40, 60, 80], [5, 30, 95, 31], [97, 100, 98, 101]);
  expect(inkBounds(page, [WHOLE])).toEqual([
    { left: 0.05, top: 0.15, right: 0.95, bottom: 0.4 },
  ]);
});

it("looks at each part by itself", () => {
  const page = drawBoxes([20, 40, 60, 80]);
  const [top, bottom] = inkBounds(page, [
    { ...WHOLE, bottom: 0.5 },
    { ...WHOLE, top: 0.5 },
  ]);
  expect(top?.bottom).toBe(0.4);
  expect(bottom).toBeUndefined();
});

it("joins and grows areas inside the page", () => {
  const joined = joinViews([
    undefined,
    { left: 0.2, top: 0.2, right: 0.4, bottom: 0.4 },
    { left: 0.01, top: 0.3, right: 0.3, bottom: 0.9 },
  ]);
  expect(joined).toEqual({ left: 0.01, top: 0.2, right: 0.4, bottom: 0.9 });
  expect(growView(joined!, [0.05, 0.05]).left).toBe(0);
});
