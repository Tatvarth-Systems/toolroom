import { describe, expect, it } from "vitest";

import { openDocument } from "../_kit/document";
import { makeFile, pageTexts } from "../_kit/fixtures";
import { combinePages } from "../_kit/pages";
import { halvesOfFile, picksOf, weaveSides, type Side } from "./logic";

/** Lists the pages of one file. */
const pagesOf = (source: number, count: number): Side[] =>
  Array.from({ length: count }, (_, page) => ({ source, page }));

describe("weaveSides", () => {
  it("turns the backs around, because the stack was flipped", () => {
    const { sides, single } = weaveSides(pagesOf(0, 3), pagesOf(1, 3), true);
    expect(sides.map(({ source, page }) => `${source}${page}`)).toEqual([
      "00",
      "12",
      "01",
      "11",
      "02",
      "10",
    ]);
    expect(single).toBe(0);
  });

  it("counts pages without a partner", () => {
    const { sides, single } = weaveSides(pagesOf(0, 3), pagesOf(1, 1), false);
    expect(sides).toHaveLength(4);
    expect(single).toBe(2);
    expect(weaveSides([], [], true)).toEqual({ sides: [], single: 0 });
  });
});

it("splits one file into fronts and backs", () => {
  const { fronts, backs } = halvesOfFile(5);
  expect(fronts.map(({ page }) => page)).toEqual([0, 1, 2]);
  expect(backs.map(({ page }) => page)).toEqual([3, 4]);
});

it("builds the file with the backs turned", async () => {
  const files = await Promise.all(
    ["Front", "Back"].map((label) => makeFile({ pages: 2, label })),
  );
  const { sides } = weaveSides(pagesOf(0, 2), pagesOf(1, 2), true);
  const [{ data }] = await combinePages({
    sources: files.map((file) => ({ file })),
    picks: picksOf(sides, ({ source }) => source === 1, true),
    name: "out.pdf",
  });
  const result = await openDocument({ file: new Blob([data]) });
  expect(await pageTexts(result)).toEqual([
    "Front 1",
    "Back 2",
    "Front 2",
    "Back 1",
  ]);
  expect(result.getPages().map((page) => page.getRotation().angle)).toEqual([
    0, 180, 0, 180,
  ]);
});
