import { describe, expect, it } from "vitest";

import { cutPages } from "../_kit/cut-pages";
import { openDocument, saveDocument } from "../_kit/document";
import { linkTargets, makePdf } from "../_kit/fixtures";
import { planCuts, widePages } from "./halves";

const usual = { place: 0.5, across: false, kind: "book" } as const;

describe("planCuts", () => {
  it("cuts the chosen pages and keeps the others whole", () => {
    const cuts = planCuts(3, { ...usual, chosen: new Set([1]) });
    expect(cuts.map(({ page }) => page)).toEqual([0, 1, 1, 2]);
    expect(cuts[0].view).toBeUndefined();
    expect(cuts[1].view?.right).toBe(0.5);
    expect(cuts[2].view?.left).toBe(0.5);
  });

  it("starts on the right for books read that way", () => {
    const [first] = planCuts(1, {
      ...usual,
      kind: "right-to-left",
      chosen: new Set([0]),
    });
    expect(first.view?.left).toBe(0.5);
  });

  it("puts the pages of a printed booklet in reading order", () => {
    const cuts = planCuts(4, {
      ...usual,
      kind: "booklet",
      chosen: new Set([0, 1, 2, 3]),
    });
    // The sides hold 8|1, 2|7, 6|3 and 4|5.
    expect(
      cuts.map(({ page, view }) => `${page}${view!.left ? "R" : "L"}`),
    ).toEqual(["0R", "1L", "2R", "3L", "3R", "2L", "1R", "0L"]);
  });
});

it("finds pages that are wider than tall", () => {
  expect(
    widePages([
      { width: 842, height: 595 },
      { width: 595, height: 842 },
    ]),
  ).toEqual([0]);
});

it("shows one half on each page and keeps links where they belong", async () => {
  const document = await makePdf({ pages: 2, links: [[0, 1]] });
  const file = new Blob([await saveDocument(document)]);
  const [{ data }] = await cutPages({
    source: { file },
    cuts: planCuts(2, { ...usual, chosen: new Set([0]) }),
    name: "out.pdf",
  });
  const result = await openDocument({ file: new Blob([data]) });
  const boxes = result.getPages().map((page) => page.getCropBox());
  expect(boxes).toEqual([
    { x: 0, y: 0, width: 100, height: 300 },
    { x: 100, y: 0, width: 100, height: 300 },
    { x: 0, y: 0, width: 200, height: 300 },
  ]);
  expect(linkTargets(result, 0)).toEqual([2]);
  expect(linkTargets(result, 1)).toEqual([]);
});
