import { expect, it } from "vitest";

import { DEFAULT_LOOK, isReversible, middle, restyle } from "./logic";

it("starts with the only style that can't be undone", () => {
  expect(isReversible(DEFAULT_LOOK.style)).toBe(false);
  expect(isReversible("blur")).toBe(true);
  expect(isReversible("pixels")).toBe(true);
});

it("changes only the chosen area", () => {
  const covers = [1, 2].map((id) => ({
    id,
    ...DEFAULT_LOOK,
    ...middle(100, 200),
  }));
  const next = restyle(covers, 2, { style: "blur" });
  expect(next[0]).toEqual(covers[0]);
  expect(next[1]).toEqual({ ...covers[1], style: "blur" });
  expect(restyle(covers, undefined, { round: true })).toEqual(covers);
});

it("places a new area inside the picture", () => {
  expect(middle(100, 200)).toEqual({ x: 37.5, y: 75, width: 25, height: 50 });
});
