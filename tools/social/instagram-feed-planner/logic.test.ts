import { describe, expect, it } from "vitest";

import {
  moveTo,
  planFeed,
  reopenOrder,
  shownPart,
  syncOrder,
  turnName,
} from "./logic";

describe("syncOrder", () => {
  it("puts new posts on top and forgets removed ones", () => {
    expect(syncOrder(["b", "a"], ["a", "b", "c", "d"])).toEqual([
      "c",
      "d",
      "b",
      "a",
    ]);
    expect(syncOrder(["b", "a"], ["a"])).toEqual(["a"]);
  });
});

describe("moveTo", () => {
  it("puts a post exactly where it was dropped, in both directions", () => {
    expect(moveTo(["a", "b", "c", "d"], "a", 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveTo(["a", "b", "c", "d"], "d", 1)).toEqual(["a", "d", "b", "c"]);
    expect(moveTo(["a", "b"], "a", 0)).toEqual(["a", "b"]);
  });
});

describe("shownPart", () => {
  it("cuts wide pictures at the sides and tall ones above and below", () => {
    expect(shownPart({ width: 1000, height: 1000 }, 1)).toEqual({
      x: 250,
      y: 0,
      width: 750,
      height: 1000,
    });
    expect(shownPart({ width: 900, height: 1600 }, 0)).toMatchObject({
      y: 0,
      height: 1200,
    });
  });
});

describe("planFeed", () => {
  it("leaves empty places free and counts full rows", () => {
    const from = { x: 0, y: 0, width: 3, height: 4 };
    const { size, tiles } = planFeed([
      {},
      { source: 1, from },
      {},
      { source: 0, from },
    ]);
    expect(size).toEqual({ width: 1092, height: 966 });
    expect(tiles.map(({ to }) => [to.x, to.y])).toEqual([
      [366, 0],
      [0, 486],
    ]);
  });
});

describe("turnName", () => {
  it("numbers the last post first", () => {
    expect(turnName("tea.jpg", 11, 12)).toBe("01-tea.jpg");
    expect(turnName("tea.jpg", 0, 12)).toBe("12-tea.jpg");
  });
});

describe("reopenOrder", () => {
  /** Gives the names in the order in which they are opened. */
  const open = (...names: string[]) =>
    reopenOrder(names.map((name) => ({ name }))).map(({ name }) => name);

  it("puts numbered files back in the order of the plan", () => {
    expect(open("01-a.jpg", "10-c.jpg", "02-b.jpg")).toEqual([
      "10-c.jpg",
      "02-b.jpg",
      "01-a.jpg",
    ]);
  });

  it("leaves other files alone", () => {
    expect(open("01-a.jpg", "tea.jpg")).toEqual(["01-a.jpg", "tea.jpg"]);
  });
});
