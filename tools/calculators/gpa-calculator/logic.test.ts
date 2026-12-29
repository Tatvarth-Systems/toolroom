import { describe, expect, it } from "vitest";

import { gradeAverage, neededAverage } from "../_kit/grade-average";
import { cumulativeGpa, formatGpa, gradePoints, weightedPoints } from "./logic";

describe("GPA", () => {
  it("averages the example term by credits", () => {
    const term = gradeAverage([
      { credits: 4, points: 3.7 },
      { credits: 4, points: 3.3 },
      { credits: 3, points: 4 },
      { credits: 3, points: 3 },
      { credits: 1, points: 4 },
    ]);
    expect(term?.earned).toBeCloseTo(53);
    expect(formatGpa(term?.average ?? 0)).toBe("3.53");
    const total = cumulativeGpa(term ?? { credits: 0, average: 0 }, {
      credits: 45,
      gpa: 3.2,
    });
    expect(formatGpa(total?.average ?? 0)).toBe("3.28");
    expect(
      formatGpa(neededAverage(total ?? { credits: 0, earned: 0 }, 60, 3.5)),
    ).toBe("3.72");
  });
  it("matches College Board's example of 3.4", () => {
    expect(
      gradeAverage([4, 4, 4, 3, 2].map((points) => ({ credits: 1, points })))
        ?.average,
    ).toBeCloseTo(3.4);
  });
  it("reads A+ on both scales and skips unknown letters", () => {
    expect(gradePoints("A+")).toBe(4);
    expect(gradePoints("A+", true)).toBe(4.3);
    expect(gradePoints("A", true)).toBe(4);
    expect(gradePoints("none")).toBeUndefined();
  });
  it("adds the bonus for hard classes, but not to an F", () => {
    expect(weightedPoints(4, "ap")).toBe(5);
    expect(weightedPoints(3, "honors")).toBe(3.5);
    expect(weightedPoints(0, "ap")).toBe(0);
  });
});
