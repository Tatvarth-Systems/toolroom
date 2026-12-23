import { expect, it } from "vitest";

import {
  CELLS,
  findLabels,
  labelScale,
  planLabels,
  suggestLabel,
} from "./plan";

const A4 = { width: 595.28, height: 841.89 };

it("leaves out places without a label", () => {
  const labels = findLabels([A4, A4], [CELLS.four, [CELLS.four[0]]], [0, 1]);
  expect(labels.map(({ page }) => page)).toEqual([0, 0, 0, 0, 1]);
  expect(findLabels([A4], [[undefined, CELLS.two[1]]], [0])).toHaveLength(1);
});

it("suggests one place that holds the label of every page", () => {
  const view = suggestLabel([
    [{ left: 0.2, top: 0.1, right: 0.7, bottom: 0.4 }],
    [{ left: 0.3, top: 0.1, right: 0.8, bottom: 0.45 }],
  ]);
  expect(view).toEqual({ left: 0.2, top: 0.1, right: 0.8, bottom: 0.45 });
  expect(suggestLabel([[undefined]])).toEqual(CELLS.two[0]);
});

it("puts each label on its own paper, turned when that is larger", () => {
  const labels = [
    { page: 0, view: { left: 0, top: 0, right: 0.5, bottom: 0.5 } },
    { page: 0, view: { left: 0, top: 0, right: 1, bottom: 0.4 } },
  ];
  const sheets = planLabels([A4], labels, { size: "4x6" }, 0);
  expect(sheets).toHaveLength(2);
  expect(sheets[0].width).toBeCloseTo(288);
  expect(sheets[0].height).toBeCloseTo(432);
  expect(sheets.map(({ items }) => items[0].turn)).toEqual([0, 90]);
  expect(labelScale([A4], sheets)).toBeCloseTo(288 / (A4.width / 2), 1);
});

it("fills sheets of stickers", () => {
  const view = CELLS.four[0];
  const labels = Array(5).fill({ page: 0, view });
  const sheets = planLabels([A4], labels, { perSheet: 4 }, 5);
  expect(sheets.map(({ items }) => items.length)).toEqual([4, 1]);
});
