import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/files/_kit/xml";

import { sheetSize } from "../_kit/sheet";
import {
  drawPaper,
  EXAMPLE,
  KINDS,
  limitSize,
  placeGrid,
  stepsIn,
  type Kind,
} from "./logic";

const ALL = Object.keys(KINDS) as Kind[];

describe("stepsIn", () => {
  it("counts whole steps and forgives rounding", () => {
    expect(stepsIn(0.3, 0.1)).toBe(3);
    expect(stepsIn(19.99, 5)).toBe(3);
  });
});

describe("drawPaper", () => {
  it("draws every kind at its smallest, usual and largest size", () => {
    for (const kind of ALL)
      for (const size of [
        KINDS[kind].least,
        KINDS[kind].size,
        KINDS[kind].most,
      ])
        for (const paper of ["a5", "a3"] as const) {
          const { svg } = drawPaper(
            { ...EXAMPLE, kind, size, paper, margin: 20 },
            true,
          );
          expect(svg).not.toMatch(/NaN|undefined|Infinity/);
          expect(() => parseXml(svg)).not.toThrow();
          // A file of this size still opens on a phone.
          expect(svg.length).toBeLessThan(1_500_000);
        }
  });
  it("draws squares in millimetres of the paper", () => {
    const { svg, width, height } = drawPaper(EXAMPLE, false);
    expect(svg).toContain('width="210mm" height="297mm" viewBox="0 0 210 297"');
    expect([width, height]).toEqual([210, 297]);
    const across = [...svg.matchAll(/M([\d.]+) ([\d.]+)v/g)].map(([, x]) =>
      Number(x),
    );
    expect(across).toHaveLength(39);
    expect(across[1] - across[0]).toBeCloseTo(5, 3);
  });
  it("draws a line of 5 cm", () => {
    const { svg } = drawPaper(EXAMPLE, true);
    const [, from, to] = /d="M([\d.]+) [\d.]+L([\d.]+) /.exec(svg) ?? [];
    expect(Number(to) - Number(from)).toBe(50);
  });
  it("keeps sizes within limits", () => {
    expect(limitSize("squares", 0)).toBe(2);
    expect(limitSize("music", 100)).toBe(4);
  });
});

describe("examples on the page", () => {
  it("has the number of squares right", () => {
    const grid = placeGrid(EXAMPLE, sheetSize("a4", false));
    expect([grid.columns, grid.rows, grid.columns * grid.rows]).toEqual([
      38, 55, 2090,
    ]);
    // 5 mm stand for 25 cm.
    expect([grid.columns * 0.25, grid.rows * 0.25]).toEqual([9.5, 13.75]);
    expect([stepsIn(190, 10), stepsIn(277, 10)]).toEqual([19, 27]);
  });
  it("names the usual sizes", () => {
    expect(
      (
        [
          "squares",
          "millimetre",
          "dots",
          "isometric",
          "hexagons",
          "polar",
        ] as const
      ).map((kind) => KINDS[kind].size),
    ).toEqual([5, 1, 5, 5, 6, 10]);
    expect([KINDS.log.size, KINDS.cornell.size]).toEqual([5, 8]);
  });
});
