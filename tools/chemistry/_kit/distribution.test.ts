import { describe, expect, it } from "vitest";

import { tValue } from "./distribution";

describe("tValue", () => {
  // Printed table of Student's t, NIST/SEMATECH e-Handbook 1.3.6.7.2.
  it.each([
    [0.05, 1, 6.314],
    [0.025, 1, 12.706],
    [0.025, 2, 4.303],
    [0.025, 5, 2.571],
    [0.025, 10, 2.228],
    [0.01, 20, 2.528],
    [0.025, 100, 1.984],
  ])("tail %f with %i degrees of freedom", (tail, freedom, value) => {
    expect(tValue(tail, freedom)).toBeCloseTo(value, 3);
  });
});
