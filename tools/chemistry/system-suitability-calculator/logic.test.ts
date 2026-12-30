import { describe, expect, it } from "vitest";

import {
  permittedRsd,
  platesOf,
  resolutionOf,
  retentionOf,
  tailingOf,
} from "./logic";

describe("system suitability", () => {
  it("matches a published plate count", () => {
    // Clinical Chemistry (Kaplan and Pesce) on LibreTexts, 4.6: 2.88 min, 0.25 min wide, 2123 plates.
    expect(platesOf({ time: 2.88, width: 0.25 }, "base")).toBeCloseTo(2123, 0);
  });

  it("matches a published resolution", () => {
    // Harvey, Analytical Chemistry 2.1, example 12.2.1: limonene and γ-terpinene, printed as 1.48.
    expect(
      resolutionOf(
        { time: 8.36, width: 0.96 },
        { time: 9.54, width: 0.64 },
        "base",
      ),
    ).toBeCloseTo(1.475, 6);
  });

  it("gives nearly the same answers from either width of a Gaussian peak", () => {
    const sigma = 0.05;
    const half = { time: 5, width: 2.35482 * sigma };
    const base = { time: 5, width: 4 * sigma };
    expect(platesOf(half, "half") / platesOf(base, "base")).toBeCloseTo(1, 2);
    expect(
      resolutionOf(half, { ...half, time: 6 }, "half") /
        resolutionOf(base, { ...base, time: 6 }, "base"),
    ).toBeCloseTo(1, 2);
  });

  it("gives the table of permitted RSD in the harmonised chapter", () => {
    // JP general test 2.00, table 2.00-1.
    const table = {
      102: [0.41, 0.59, 0.73, 0.85],
      102.5: [0.52, 0.74, 0.92, 1.06],
      103: [0.62, 0.89, 1.1, 1.27],
    };
    for (const [limit, row] of Object.entries(table))
      row.forEach((value, index) =>
        expect(permittedRsd(Number(limit), index + 3)).toBeCloseTo(value, 2),
      );
    expect(permittedRsd(102, 7)).toBeUndefined();
    expect(permittedRsd(100, 6)).toBeUndefined();
  });

  it("works out tailing and retention", () => {
    expect(tailingOf(0.3, 0.12)).toBeCloseTo(1.25);
    expect(retentionOf(6, 1.5)).toBeCloseTo(3);
  });
});
