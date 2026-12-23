import { describe, expect, it } from "vitest";

import { changeRows, kindOf, pagesOfChange } from "./changes";
import type { Word } from "./words";

/** Makes words that are on given pages. */
const words = (...list: [string, number][]): Word[] =>
  list.map(([text, page]) => ({ text, page, boxes: [] }));

const before = words(["one", 0], ["two", 0], ["three", 1]);
const after = words(["one", 0], ["2", 0], ["three", 1], ["four", 2]);

describe("changes", () => {
  it("names the kind and finds the pages", () => {
    const changed = { before: [1, 2], after: [1, 2] } as const;
    const added = { before: [3, 3], after: [3, 4] } as const;
    const removed = { before: [2, 3], after: [2, 2] } as const;
    expect([changed, added, removed].map(kindOf)).toEqual([
      "changed",
      "added",
      "removed",
    ]);
    expect(pagesOfChange(added, before, after)).toEqual({
      before: 1,
      after: 2,
    });
    expect(pagesOfChange(removed, before, after)).toEqual({
      before: 1,
      after: 0,
    });
  });

  it("writes a table", () => {
    expect(
      changeRows(
        [
          { before: [1, 2], after: [1, 2] },
          { before: [3, 3], after: [3, 4] },
        ],
        before,
        after,
      ).slice(1),
    ).toEqual([
      ["1", "Changed", "1", "two", "1", "2"],
      ["2", "Added", "", "", "3", "four"],
    ]);
  });
});
