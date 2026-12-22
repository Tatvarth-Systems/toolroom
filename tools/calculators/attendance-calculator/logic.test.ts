import { describe, expect, it } from "vitest";

import { checkAttendance, planTerm } from "./logic";

describe("checkAttendance", () => {
  // The table in the article.
  it.each([
    [44, 73.33, 4],
    [42, 70, 12],
    [39, 65, 24],
    [36, 60, 36],
  ])("needs a run of classes after %d of 60", (attended, percent, next) => {
    const answer = checkAttendance(attended, 60, 75);
    expect(answer.percent).toBeCloseTo(percent, 2);
    expect(answer).toMatchObject({ ok: false, mustAttend: next, canMiss: 0 });
  });

  it("counts the classes that can be missed", () => {
    expect(checkAttendance(50, 60, 75)).toMatchObject({ ok: true, canMiss: 6 });
    expect((50 / 66) * 100).toBeCloseTo(75.76, 2);
    expect((50 / 67) * 100).toBeCloseTo(74.63, 2);
    expect(checkAttendance(45, 60, 75)).toMatchObject({ ok: true, canMiss: 0 });
  });

  it("knows when 100% is gone", () => {
    expect(checkAttendance(59, 60, 100).mustAttend).toBeUndefined();
    expect(checkAttendance(60, 60, 100)).toMatchObject({
      ok: true,
      canMiss: 0,
    });
  });

  it("is never one class out, for any figures", () => {
    for (const required of [60, 66.67, 75, 80, 85.5])
      for (let held = 1; held <= 60; held += 1)
        for (let attended = 0; attended <= held; attended += 1) {
          const {
            ok,
            canMiss,
            mustAttend = 0,
          } = checkAttendance(attended, held, required);
          /** Checks the requirement in whole numbers, free of rounding. */
          const meets = (a: number, h: number): boolean =>
            Math.round(a * 10_000) >= Math.round(required * 100) * h;
          if (ok !== meets(attended, held))
            throw new Error(`${attended}/${held} at ${required}`);
          if (
            ok &&
            !(
              meets(attended, held + canMiss) &&
              !meets(attended, held + canMiss + 1)
            )
          )
            throw new Error(`miss ${attended}/${held} at ${required}`);
          if (
            !ok &&
            !(
              meets(attended + mustAttend, held + mustAttend) &&
              !meets(attended + mustAttend - 1, held + mustAttend - 1)
            )
          )
            throw new Error(`attend ${attended}/${held} at ${required}`);
        }
  });
});

describe("planTerm", () => {
  it("matches the term in the article", () => {
    expect(planTerm(42, 60, 30, 75)).toMatchObject({
      best: 80,
      attend: 26,
      miss: 4,
      possible: true,
    });
  });

  it("handles a safe term and a lost one", () => {
    expect(planTerm(58, 60, 5, 75)).toMatchObject({ attend: 0, miss: 5 });
    expect(planTerm(20, 60, 10, 75)).toMatchObject({
      miss: 0,
      possible: false,
    });
    // A term of 90 classes leaves 22 to spare.
    expect(planTerm(0, 0, 90, 75).miss).toBe(22);
  });
});
