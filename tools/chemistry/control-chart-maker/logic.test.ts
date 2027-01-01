import { describe, expect, it } from "vitest";

import { checkRules, limitsFrom, readResults, RULES, scoreOf } from "./logic";

const ALL = RULES.map(({ id }) => id);

describe("readResults", () => {
  it("reads figures with and without a label", () => {
    expect(
      readResults("Date\tResult\n01/12/2026\t99.8\nBatch 7, 100.2\n101")
        .results,
    ).toEqual([
      { label: "01/12/2026", value: 99.8 },
      { label: "Batch 7", value: 100.2 },
      { label: "3", value: 101 },
    ]);
    expect(readResults("99\nn/a\n98").wrong).toEqual([2]);
  });
});

describe("checkRules", () => {
  it("1-3s and 1-2s need more than the limit", () => {
    expect(checkRules([3, 3.1, -3.1], ["1-3s"])).toEqual([
      [],
      ["1-3s"],
      ["1-3s"],
    ]);
    expect(checkRules([2, 2.1], ["1-2s"])).toEqual([[], ["1-2s"]]);
  });

  it("2-2s needs the same side", () => {
    expect(checkRules([2.1, 2.2], ["2-2s"])[1]).toEqual(["2-2s"]);
    expect(checkRules([2.1, -2.2], ["2-2s"])[1]).toEqual([]);
  });

  it("R-4s only looks inside a run", () => {
    expect(checkRules([2.1, -2.2], ["R-4s"], 1)[1]).toEqual([]);
    expect(checkRules([2.1, -2.2], ["R-4s"], 2)[1]).toEqual(["R-4s"]);
    expect(checkRules([0, 2.1, -2.2, 0], ["R-4s"], 2).flat()).toEqual([]);
  });

  it("4-1s and 10x finish with the last of the row", () => {
    expect(checkRules([1.1, 1.2, 1.3, 1.4], ["4-1s"])).toEqual([
      [],
      [],
      [],
      ["4-1s"],
    ]);
    const row = Array.from({ length: 10 }, () => -0.2);
    expect(checkRules(row, ALL)[8]).toEqual([]);
    expect(checkRules(row, ALL)[9]).toEqual(["10x"]);
    expect(checkRules([0, ...row.slice(1)], ALL)[9]).toEqual([]);
  });
});

describe("limitsFrom", () => {
  it("uses the first results only", () => {
    const { results } = readResults("9\n10\n11\n50");
    expect(limitsFrom(results, 3)).toMatchObject({ mean: 10, deviation: 1 });
  });
});

it("a result exactly on a limit doesn't break it", () => {
  for (const [value, mean, deviation] of [
    [5.4, 5.1, 0.1],
    [7.15, 7, 0.05],
    [10.3, 10, 0.1],
  ])
    expect(checkRules([scoreOf(value, mean, deviation)], ["1-3s"])).toEqual([
      [],
    ]);
  expect(checkRules([scoreOf(5.41, 5.1, 0.1)], ["1-3s"])).toEqual([["1-3s"]]);
});
