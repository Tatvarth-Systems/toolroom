import { describe, expect, it } from "vitest";

import {
  coverPerYard,
  CU_M_PER_CU_YD,
  fromPoundsPerYard,
  KG_PER_TON,
  MATERIALS,
  planLayer,
  type BagId,
} from "./logic";

const SQ_FT = 0.3048 ** 2;
const INCH = 0.0254;

/** Plans a layer from square feet and inches. */
const plan = (
  feet: number,
  inches: number,
  extraPercent: number,
  pounds: number,
  bag: BagId = "none",
) => {
  const answer = planLayer({
    area: feet * SQ_FT,
    depth: inches * INCH,
    extraPercent,
    density: fromPoundsPerYard(pounds),
    bag,
  });
  return {
    yards: answer.volume / CU_M_PER_CU_YD,
    tons: answer.weight / KG_PER_TON,
    bags: answer.bags,
  };
};

describe("planLayer", () => {
  it("matches the path in the article", () => {
    expect(plan(200, 2, 0, 2835).yards).toBeCloseTo(1.23, 2);
    const { yards, tons, bags } = plan(200, 2, 10, 2835);
    expect(yards).toBeCloseTo(1.36, 2);
    expect(tons).toBeCloseTo(1.925, 3);
    expect(bags).toBeUndefined();
  });

  it("matches the driveway in the FAQ", () => {
    const { yards, tons } = plan(800, 4, 10, 2700);
    expect(yards).toBeCloseTo(10.9, 1);
    expect(tons).toBeCloseTo(14.7, 1);
  });

  it("counts bags by volume and by weight", () => {
    expect(plan(108, 3, 0, 506, "ft2").bags).toBe(14);
    expect(plan(108, 3, 0, 506, "ft3").bags).toBe(9);
    expect(plan(8, 3, 0, 506, "ft2").bags).toBe(1);
    const path = planLayer({
      area: 20,
      depth: 0.05,
      extraPercent: 10,
      density: 1680,
      bag: "bulk",
    });
    expect(path.volume).toBeCloseTo(1.1, 8);
    expect(path.weight).toBeCloseTo(1848, 6);
    expect(path.bags).toBe(3);
  });

  // The table in the article.
  it.each([
    [1, 324],
    [2, 162],
    [3, 108],
    [4, 81],
    [6, 54],
  ])("covers with a yard at %d in", (inches, feet) =>
    expect(coverPerYard(inches)).toBe(feet),
  );

  it("uses weights the article names", () => {
    /** Returns the US tons in a cubic yard of a material. */
    const tons = (id: string) =>
      (MATERIALS.find(({ value }) => value === id)?.pounds ?? 0) / 2000;
    expect(tons("gravel")).toBeCloseTo(1.42, 2);
    expect(tons("sand")).toBe(1.5);
    expect(tons("topsoil")).toBeCloseTo(1.2, 1);
    expect(tons("bark")).toBeCloseTo(0.25, 2);
    expect(fromPoundsPerYard(2835) / 1000).toBeCloseTo(1.7, 1);
  });
});
