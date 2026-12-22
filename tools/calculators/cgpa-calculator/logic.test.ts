import { describe, expect, it } from "vitest";

import { gradeAverage, neededAverage } from "./logic";

const SUBJECTS = [
  { credits: 4, points: 9 },
  { credits: 4, points: 8 },
  { credits: 3, points: 10 },
  { credits: 2, points: 7 },
  { credits: 1, points: 9 },
];
const SEMESTERS = [
  { credits: 20, points: 7.8 },
  { credits: 22, points: 8.1 },
  { credits: 24, points: 8.4 },
];

describe("gradeAverage", () => {
  it("matches the semester in the article", () => {
    const answer = gradeAverage(SUBJECTS);
    expect(answer).toMatchObject({ credits: 14, earned: 121 });
    expect(answer?.average).toBeCloseTo(8.64, 2);
    expect(SUBJECTS.reduce((sum, { points }) => sum + points, 0) / 5).toBe(8.6);
  });

  it("weights semesters by credits", () => {
    expect(gradeAverage(SEMESTERS)?.average).toBeCloseTo(8.12, 2);
  });

  it("counts a failed subject and needs some credits", () => {
    expect(
      gradeAverage([
        { credits: 4, points: 0 },
        { credits: 4, points: 8 },
      ])?.average,
    ).toBe(4);
    expect(gradeAverage([])).toBeUndefined();
    expect(gradeAverage([{ credits: 0, points: 8 }])).toBeUndefined();
  });
});

describe("neededAverage", () => {
  it("matches the plan in the article", () => {
    const done = { credits: 66, earned: 535.8 };
    const needed = neededAverage(done, 94, 8.5);
    expect(needed).toBeCloseTo(8.77, 2);
    expect((done.earned + needed * 94) / 160).toBeCloseTo(8.5, 10);
    expect(neededAverage(done, 10, 9.5)).toBeGreaterThan(10);
  });
});
