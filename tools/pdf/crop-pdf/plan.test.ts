import { expect, it } from "vitest";

import { moveEdges, moveView, spanView } from "../_kit/crop-box";
import { MM } from "../_kit/paper";
import { WHOLE } from "../_kit/placement";
import { planCrops, readEdges, trimEdges } from "./plan";

const PAGE = { width: 100 * MM, height: 200 * MM };
const AREA = { left: 0.2, top: 0.2, right: 0.8, bottom: 0.8 };

it("uses one crop for all pages, one for each side or one for each page", () => {
  const crops = { all: AREA, even: AREA, "2": AREA };
  /** Lists the pages that get cropped. */
  const cropped = (sharing: "all" | "sides" | "each") =>
    planCrops(4, crops, sharing).flatMap(({ page, view }) =>
      view ? [page] : [],
    );
  expect(cropped("all")).toEqual([0, 1, 2, 3]);
  expect(cropped("sides")).toEqual([1, 3]);
  expect(cropped("each")).toEqual([2]);
  expect(planCrops(1, { all: WHOLE }, "all")).toEqual([{ page: 0 }]);
});

it("trims empty edges and leaves the wanted margin", () => {
  const printed = [AREA, { ...AREA, left: 0.1 }, undefined];
  const sizes = [PAGE, PAGE, PAGE];
  const { all } = trimEdges(sizes, printed, "all", 5);
  expect(all.left).toBeCloseTo(0.05);
  expect(all.top).toBeCloseTo(0.175);
  const each = trimEdges(sizes, printed, "each", 0);
  expect(Object.keys(each)).toEqual(["0", "1"]);
  expect(each["0"].left).toBeCloseTo(0.2);
});

it("measures edges in millimeters", () => {
  const edges = readEdges(PAGE, { ...AREA, right: 0.9 });
  expect(edges.top).toBeCloseTo(40);
  expect(edges.right).toBeCloseTo(10);
});

it("keeps the marked area on the page", () => {
  const moved = moveView(AREA, 0.5, 0);
  expect(moved.left).toBeCloseTo(0.4);
  expect(moved.right).toBeCloseTo(1);
  expect(moveEdges(AREA, ["left"], 0.9, 0).left).toBeCloseTo(0.78);
  expect(spanView([0.5, 0.5], [0.2, 1.4])).toEqual({
    left: 0.2,
    top: 0.5,
    right: 0.5,
    bottom: 1,
  });
  expect(spanView([0.5, 0.5], [0.505, 0.9])).toBeUndefined();
});
