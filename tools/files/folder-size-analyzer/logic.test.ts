import { describe, expect, it } from "vitest";

import { buildTree } from "../_kit/tree";
import {
  endingOf,
  endingShares,
  findFolder,
  folderShares,
  kindShares,
  largestFiles,
  percent,
  yearShares,
} from "./logic";

const items = [
  {
    path: "Trip/Day 1/a.MP4",
    size: 700,
    modified: new Date(2024, 5).getTime(),
  },
  {
    path: "Trip/Day 1/b.jpg",
    size: 100,
    modified: new Date(2026, 5).getTime(),
  },
  { path: "Trip/plan.pdf", size: 150, modified: new Date(2026, 1).getTime() },
  { path: "Trip/README", size: 50 },
].map((item, id) => ({ ...item, id }));
const tree = buildTree(items);

/** Shortens rows to what matters. */
const brief = (shares: { name: string; size: number; count: number }[]) =>
  shares.map(({ name, size, count }) => [name, size, count]);

describe("folder sizes", () => {
  it("lists a folder with everything below it, largest first", () => {
    expect(brief(folderShares(findFolder(tree, "Trip/")))).toEqual([
      ["Day 1", 800, 2],
      ["plan.pdf", 150, 1],
      ["README", 50, 1],
    ]);
  });

  it("falls back to the top when a folder is gone", () => {
    expect(findFolder(tree, "Trip/Day 9/")).toBe(tree);
    expect(findFolder(tree, "Trip/Day 1/").size).toBe(800);
  });

  it("adds up kinds, endings and years", () => {
    expect(brief(kindShares(items))).toEqual([
      ["Videos", 700, 1],
      ["Documents", 150, 1],
      ["Pictures", 100, 1],
      ["Other", 50, 1],
    ]);
    expect(brief(endingShares(items)).at(-1)).toEqual(["No ending", 50, 1]);
    expect(brief(yearShares(items))).toEqual([
      ["Unknown", 50, 1],
      ["2026", 250, 2],
      ["2024", 700, 1],
    ]);
  });

  it("finds the largest files", () => {
    expect(largestFiles(items, 2).map(({ path }) => path)).toEqual([
      "Trip/Day 1/a.MP4",
      "Trip/plan.pdf",
    ]);
  });

  it("reads endings and writes shares", () => {
    expect(["a.b.Zip", ".env", "x", "d.d/x"].map(endingOf)).toEqual([
      "zip",
      "",
      "",
      "",
    ]);
    expect([
      percent(1, 3),
      percent(1, 1e5),
      percent(5, 100),
      percent(0, 0),
    ]).toEqual(["33%", "<0.1%", "5.0%", "0%"]);
  });
});
