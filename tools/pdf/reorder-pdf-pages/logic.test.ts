import { describe, expect, it } from "vitest";

import {
  duplicateSheets,
  insertBlank,
  isUnchanged,
  moveSheets,
  startSheets,
  toPicks,
  type Sheet,
} from "./logic";

/** Shows sheets as page numbers, with "-" for an empty one. */
const show = (sheets: readonly Sheet[]) =>
  sheets
    .map(({ page }) => (page === undefined ? "-" : String(page + 1)))
    .join("");

/** Chooses pages by their number. */
const pages = (...numbers: number[]) =>
  new Set(numbers.map((number) => `p${number - 1}`));

describe("moveSheets", () => {
  it("moves one sheet either way", () => {
    expect(show(moveSheets(startSheets(5), pages(1), 3))).toBe("23145");
    expect(show(moveSheets(startSheets(5), pages(4), 0))).toBe("41235");
    expect(show(moveSheets(startSheets(5), pages(2), 5))).toBe("13452");
  });

  it("moves several together, keeping their order", () => {
    expect(show(moveSheets(startSheets(5), pages(1, 4), 2))).toBe("21435");
  });

  it("changes nothing when dropped where it was", () => {
    expect(show(moveSheets(startSheets(3), pages(2), 1))).toBe("123");
    expect(show(moveSheets(startSheets(3), pages(2), 2))).toBe("123");
  });
});

it("puts copies behind the originals with keys of their own", () => {
  const sheets = duplicateSheets(startSheets(3), pages(1, 3), "1");
  expect(show(sheets)).toBe("11233");
  expect(new Set(sheets.map(({ key }) => key)).size).toBe(5);
});

describe("insertBlank", () => {
  const sizes = [
    { width: 100, height: 200, turn: 0 },
    { width: 300, height: 400, turn: 0 },
  ];

  it("goes behind the choice, in the size of that page", () => {
    const sheets = insertBlank(startSheets(2), pages(1), sizes, "1");
    expect(show(sheets)).toBe("1-2");
    expect(sheets[1].size).toEqual({ width: 100, height: 200 });
  });

  it("goes to the end without a choice, following a turned page", () => {
    const start = startSheets(2);
    start[1].turn = 90;
    const sheets = insertBlank(start, new Set(), sizes, "1");
    expect(show(sheets)).toBe("12-");
    expect(sheets[2].size).toEqual({ width: 400, height: 300 });
  });
});

it("knows when nothing changed, and lists pages to build", () => {
  const sheets = startSheets(2);
  expect(isUnchanged(sheets, 2)).toBe(true);
  expect(isUnchanged([...sheets].reverse(), 2)).toBe(false);
  expect(isUnchanged(sheets.slice(1), 2)).toBe(false);
  expect(toPicks([{ key: "b", turn: 0 }, sheets[1]])).toEqual([
    { blank: true, width: 595, height: 842 },
    { source: 0, page: 1, turn: 0 },
  ]);
});
