import { describe, expect, it } from "vitest";

import { summarise, weightedAverage } from "./logic";

describe("summarise", () => {
  it("describes the example in the article", () => {
    const summary = summarise([72, 85, 85, 90, 64, 78]);
    expect(summary).toMatchObject({
      count: 6,
      sum: 474,
      mean: 79,
      median: 81.5,
      modes: [85],
      modeCount: 2,
      min: 64,
      max: 90,
    });
    expect(summary?.populationDeviation).toBeCloseTo(8.8318, 4);
    expect(summary?.sampleDeviation).toBeCloseTo(9.6747, 4);
  });

  it("matches Excel's QUARTILE.INC", () => {
    const summary = summarise([1, 2, 4, 7, 8, 9, 10, 12]);
    expect(summary?.lowerQuartile).toBe(3.5);
    expect(summary?.upperQuartile).toBe(9.25);
  });

  it("shows how one large value drags the mean", () => {
    expect(summarise([30, 32, 35, 38, 500])).toMatchObject({
      mean: 127,
      median: 35,
      modes: [],
    });
    expect(summarise([3, 5, 8, 9])?.median).toBe(6.5);
  });

  it("handles short lists, ties and negatives", () => {
    expect(summarise([])).toBeUndefined();
    expect(summarise([5])).toMatchObject({
      mean: 5,
      median: 5,
      sampleDeviation: undefined,
    });
    expect(summarise([1, 1, 2, 2, 3])?.modes).toEqual([1, 2]);
    expect(summarise([-1, 1])?.geometricMean).toBeUndefined();
    expect(summarise([2, 8])?.geometricMean).toBeCloseTo(4, 12);
  });
});

describe("weightedAverage", () => {
  it("weighs marks by credits, ignoring names", () => {
    const result = weightedAverage("Maths 85 4\nPhysics, 72, 3\n90\t2\n");
    expect(result.badLines).toEqual([]);
    expect(result.totalProduct).toBe(736);
    expect(result.mean).toBeCloseTo(81.7778, 4);
  });

  it("points at lines it can't use", () => {
    expect(weightedAverage("85 4\nabsent\n\n70").badLines).toEqual([2, 4]);
    expect(weightedAverage("85 -1").badLines).toEqual([1]);
    expect(weightedAverage("85 0").mean).toBeUndefined();
  });
});
