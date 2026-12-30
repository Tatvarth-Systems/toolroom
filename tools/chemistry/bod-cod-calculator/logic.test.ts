import { describe, expect, it } from "vitest";

import {
  PHTHALATE_COD,
  planSample,
  readBod,
  readBottle,
  readCod,
  seedCorrection,
} from "./logic";

/** Builds bottles that all start at 8.0 mg/L. */
const bottles = (...pairs: [number, number][]) =>
  pairs.map(([sample, end]) => ({ sample, start: 8, end }));

describe("BOD", () => {
  it("matches the seeded example of North Carolina's laboratory branch", () => {
    const run = bottles(
      [6, 6.9],
      [30, 6.1],
      [75, 4.1],
      [150, 1.5],
      [300, 0.13],
    );
    const read = run.map((bottle) => readBottle(bottle, 300, 0.8));
    expect(read.map(({ bod }) => Number(bod.toFixed(2)))).toEqual([
      15, 11, 12.4, 11.4, 7.07,
    ]);
    expect(read.map(({ state }) => state)).toEqual([
      "little",
      "little",
      "fine",
      "fine",
      "empty",
    ]);
    expect(readBod(run, 300, 0.8)).toEqual({
      value: expect.closeTo(11.9, 9),
      count: 2,
    });
  });

  it("matches a class example: 10 mL in 300 mL, from 9 to 4.5 mg/L", () => {
    expect(
      readBod([{ sample: 10, start: 9, end: 4.5 }], 300)?.value,
    ).toBeCloseTo(135, 9);
  });

  it("states a bound when no bottle counts", () => {
    expect(
      readBod(bottles([1, 7], [2, 6.9], [5, 6.6]), 300, 0.8),
    ).toMatchObject({ sign: "<", value: 120 });
    expect(readBod(bottles([6, 0.35], [30, 0]), 300, 0.8)).toMatchObject({
      sign: ">",
      value: expect.closeTo(342.5, 9),
    });
    expect(readBod(bottles([6, 7.9], [30, 0]), 300)).toBeUndefined();
    expect(readBod([], 300)).toBeUndefined();
  });

  it("counts a bottle at exactly 2 used and 1 left", () => {
    expect(readBottle({ sample: 10, start: 7.6, end: 5.6 }, 300).state).toBe(
      "fine",
    );
    expect(readBottle({ sample: 10, start: 8, end: 1 }, 300).state).toBe(
      "fine",
    );
  });

  it("works out the seed as Wisconsin's example: 0.375 mg/L for each mL", () => {
    expect(seedCorrection(3.75, 10, 2)).toBeCloseTo(0.75, 9);
  });

  it("plans a sample that uses 2 and leaves 1 mg/L", () => {
    expect(planSample(200, 300, 8)).toEqual({
      least: 3,
      most: 10.5,
      isClean: false,
    });
    expect(planSample(1, 300, 8)).toEqual({
      least: 300,
      most: 300,
      isClean: true,
    });
  });
});

describe("COD", () => {
  it("matches a published titration: 14.1 and 13.2 mL of 0.1 N for 2.5 mL", () => {
    expect(readCod(14.1, 13.2, 0.1, 2.5)).toBeCloseTo(288, 9);
    expect(readCod(14.1, 13.2, 0.1, 2.5, 10)).toBeCloseTo(2880, 8);
  });

  it("gives phthalate the oxygen demand of the check solution: 425 mg make 500", () => {
    expect(425 * PHTHALATE_COD).toBeCloseTo(499.4, 1);
  });
});
