import { describe, expect, it } from "vitest";

import { spreadOf } from "./statistics";

describe("spreadOf", () => {
  it("uses the sample standard deviation", () => {
    const spread = spreadOf([10.08, 10.11, 10.09, 10.1, 10.12])!;
    expect(spread.mean).toBeCloseTo(10.1, 9);
    expect(spread.deviation).toBeCloseTo(0.0158, 4);
    expect(spread.relative).toBeCloseTo(0.157, 3);
  });

  it("gives no spread for one value and nothing for none", () => {
    expect(spreadOf([5])).toEqual({ count: 1, mean: 5 });
    expect(spreadOf([])).toBeUndefined();
  });
});

it("finds no spread in equal results", () => {
  expect(spreadOf(Array.from({ length: 10 }, () => 5.1))).toMatchObject({
    mean: 5.1,
    deviation: 0,
  });
});
