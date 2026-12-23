import { describe, expect, it } from "vitest";

import { paperSize } from "../_kit/paper";
import { fillUp, foldSection, planBooklet, type BookletOptions } from "./logic";

const A5 = { width: 419.53, height: 595.28 };

const usual: BookletOptions = { paper: paperSize("a4"), margin: 0, fold: 0 };

/** Reads a plan as the page left and right of the fold on each side, with a dash for empty ones. */
const read = (count: number, options: Partial<BookletOptions> = {}) =>
  planBooklet(Array(count).fill(A5), { ...usual, ...options }).map(
    ({ width, items }) =>
      [0, 1]
        .map((half) => {
          const item = items.find(
            ({ box }) => Number(box.x + box.width / 2 > width / 2) === half,
          );
          return item ? item.page + 1 : "-";
        })
        .join("|"),
  );

describe("fillUp", () => {
  it("adds empty pages up to a multiple of four", () => {
    expect(fillUp(5)).toHaveLength(8);
    expect(fillUp(8)).toHaveLength(8);
    expect(fillUp(3, true)).toEqual([0, 1, undefined, 2]);
  });
});

describe("planBooklet", () => {
  it("orders pages so that folding puts them right", () => {
    expect(read(8)).toEqual(["8|1", "2|7", "6|3", "4|5"]);
    expect(read(5)).toEqual(["-|1", "2|-", "-|3", "4|5"]);
    expect(read(5, { keepBackCover: true })).toEqual([
      "5|1",
      "2|-",
      "-|3",
      "4|-",
    ]);
  });

  it("starts from the other side for right-to-left books", () => {
    expect(read(4, { rightToLeft: true })).toEqual(["1|4", "3|2"]);
  });

  it("makes several sections for thick books", () => {
    expect(read(12, { sectionSheets: 1 })).toEqual([
      "4|1",
      "2|3",
      "8|5",
      "6|7",
      "12|9",
      "10|11",
    ]);
  });

  it("turns only the backs over for the long edge", () => {
    const [front, back] = planBooklet(Array(4).fill(A5), {
      ...usual,
      flipLongEdge: true,
    });
    expect(front.items.map(({ turn }) => turn)).toEqual([0, 0]);
    expect(back.items.map(({ turn }) => turn)).toEqual([180, 180]);
    // Page 2 was left of the fold and is right of it once the sheet is turned.
    expect(back.items[0].box.x).toBeGreaterThan(back.width / 2 - 1);
  });
});

it("pairs what lies on the same sheet", () => {
  expect(foldSection([1, 2, 3, 4])).toEqual([
    [4, 1],
    [2, 3],
  ]);
});
