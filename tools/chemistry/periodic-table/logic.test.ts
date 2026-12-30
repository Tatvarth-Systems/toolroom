import { describe, expect, it } from "vitest";

import { ELEMENTS, findElement } from "../_kit/atomic-weights";
import { FACTS } from "./element-facts";
import {
  BLOCKS,
  cellFigure,
  placeOf,
  searchElements,
  writeShells,
  writeWeight,
} from "./logic";

describe("placeOf", () => {
  it.each([
    [1, 1, 1],
    [2, 18, 1],
    [3, 1, 2],
    [5, 13, 2],
    [12, 2, 3],
    [13, 13, 3],
    [21, 3, 4],
    [26, 8, 4],
    [56, 2, 6],
    [57, 3, 9],
    [71, 17, 9],
    [72, 4, 6],
    [80, 12, 6],
    [89, 3, 10],
    [104, 4, 7],
    [118, 18, 7],
  ])("puts element %i in column %i, row %i", (z, column, row) => {
    expect(placeOf(z)).toEqual({ column, row });
  });

  it("gives every element its own place", () => {
    const places = ELEMENTS.map(({ z }) => JSON.stringify(placeOf(z)));
    expect(new Set(places).size).toBe(118);
  });
});

describe("facts", () => {
  it("cover every element with a known block", () => {
    for (const { symbol } of ELEMENTS)
      expect(BLOCKS, symbol).toContain(FACTS[symbol].block);
  });

  it("are written for the cells", () => {
    expect(cellFigure(findElement("Hg")!, "melts")).toBe("−39");
    expect(cellFigure(findElement("He")!, "electronegativity")).toBe("–");
    expect(writeWeight(findElement("Tc")!)).toMatch(/^\[\d+\]$/);
    expect(writeWeight(findElement("Na")!)).toBe("22.99");
    expect(writeShells("[Ar]4s1 3d10")).toBe("[Ar] 4s¹ 3d¹⁰");
  });
});

describe("searchElements", () => {
  it("finds symbols, numbers, names and US spellings", () => {
    expect(searchElements("fe")[0].name).toBe("Iron");
    expect(searchElements("47")[0].symbol).toBe("Ag");
    expect(searchElements("aluminum")[0].symbol).toBe("Al");
    expect(searchElements("sulphur")[0].symbol).toBe("S");
    expect(searchElements("")).toEqual([]);
  });
});
