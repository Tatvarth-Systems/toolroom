import { describe, expect, it } from "vitest";

import { solvePercentage, type PercentageMode } from "./logic";

describe("solvePercentage", () => {
  // Includes every worked example in the article.
  it.each<[PercentageMode, number, number, string]>([
    ["of", 18, 2500, "450"],
    ["of", 12.5, 2000, "250"],
    ["of", 8, 50, "4"],
    ["share", 45, 60, "75%"],
    ["share", 450, 600, "75%"],
    ["change", 800, 1000, "25%"],
    ["change", 1000, 800, "20%"],
    ["change", 100, 250, "150%"],
    ["change", 10, 12, "20%"],
    ["adjust", 100, 20, "120"],
    ["whole", 45, 75, "60"],
    ["before", 1180, 18, "1,000"],
  ])("%s %d and %d is %s", (mode, a, b, value) => {
    const { answer } = solvePercentage(mode, a, b);
    expect(answer?.value).toBe(value);
    expect(answer?.steps.length).toBeGreaterThan(1);
  });

  it("names the direction of a change", () => {
    expect(solvePercentage("change", 800, 1000).answer?.label).toBe("Increase");
    expect(solvePercentage("change", 1000, 800).answer?.label).toBe("Decrease");
    expect(solvePercentage("change", 5, 5).answer?.label).toBe("No change");
    expect(solvePercentage("change", -50, -25).answer?.label).toBe("Increase");
  });

  it("gives the decrease beside the increase", () => {
    expect(solvePercentage("adjust", 120, 20).answer?.rows[0].value).toBe("96");
    expect(solvePercentage("before", 800, 20).answer?.rows[0].value).toBe(
      "1,000",
    );
    expect(solvePercentage("before", 800, 100).answer?.rows[0].value).toBe(
      "Not possible",
    );
  });

  it("explains questions with no answer", () => {
    expect(solvePercentage("share", 5, 0).error).toBeTruthy();
    expect(solvePercentage("change", 0, 50).error).toBeTruthy();
    expect(solvePercentage("whole", 5, 0).error).toBeTruthy();
    expect(solvePercentage("before", 5, -100).error).toBeTruthy();
  });
});
