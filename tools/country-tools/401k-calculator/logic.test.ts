import { describe, expect, it } from "vitest";

import { content } from "./content";
import {
  catchUpAt,
  LIMITS,
  matchPercent,
  projectPlan,
  type PlanInput,
} from "./logic";

const example: PlanInput = {
  age: 35,
  retireAt: 65,
  pay: 75_000,
  raise: 3,
  contribution: 6,
  match: [{ percent: 50, upTo: 6 }],
  balance: 40_000,
  growth: 7,
  inflation: 2.5,
};

describe("catchUpAt", () => {
  it("starts at 50 and is larger from 60 to 63", () => {
    expect([49, 50, 59, 60, 63, 64].map(catchUpAt)).toEqual([
      0, 8500, 8500, 11_750, 11_750, 8500,
    ]);
  });
});

describe("matchPercent", () => {
  const safeHarbor = [
    { percent: 100, upTo: 3 },
    { percent: 50, upTo: 2 },
  ];
  it("fills one step after the other", () => {
    expect(matchPercent(2, safeHarbor)).toBe(2);
    expect(matchPercent(4, safeHarbor)).toBe(3.5);
    expect(matchPercent(5, safeHarbor)).toBe(4);
    expect(matchPercent(20, safeHarbor)).toBe(4);
  });
});

describe("projectPlan", () => {
  it("matches the table in the text", () => {
    for (const [share, balance, today] of content.sections[0].table!.rows) {
      const result = projectPlan({
        ...example,
        contribution: Number.parseFloat(share),
      });
      const text = (value: number) =>
        `$${Math.round(value).toLocaleString("en-US")}`;
      expect(text(result.balance)).toBe(balance);
      expect(text(result.inTodaysMoney)).toBe(today);
    }
    expect(projectPlan({ ...example, contribution: 3 }).missedMatch).toBe(1125);
    expect(projectPlan(example).missedMatch).toBe(0);
  });

  it("matches the ages in the text", () => {
    const from = (age: number, growth = 7) =>
      Math.round(projectPlan({ ...example, balance: 0, age, growth }).balance);
    expect([from(25), from(35), from(45), from(25, 5)]).toEqual([
      2_039_108, 902_696, 359_264, 1_304_021,
    ]);
  });

  it("just adds up without growth", () => {
    const flat = projectPlan({
      ...example,
      retireAt: 37,
      raise: 0,
      growth: 0,
      inflation: 0,
    });
    expect(flat.years).toHaveLength(2);
    expect(flat.balance).toBeCloseTo(40_000 + 2 * (4500 + 2250), 6);
    expect(flat.growth).toBeCloseTo(0, 6);
  });

  it("keeps the employee, the matched pay and the total under the limits", () => {
    const rich = projectPlan({
      ...example,
      age: 60,
      pay: 600_000,
      contribution: 50,
      match: [{ percent: 300, upTo: 20 }],
      inflation: 0,
      raise: 0,
    });
    expect(rich.years[0].own).toBe(LIMITS.deferral + LIMITS.higherCatchUp);
    expect(rich.years[0].employer).toBe(LIMITS.total - LIMITS.deferral);
    expect(rich.years[4].own).toBe(LIMITS.deferral + LIMITS.catchUp);
    const matched = projectPlan({ ...example, pay: 500_000, contribution: 5 });
    expect(matched.years[0].employer).toBeCloseTo(375_000 * 0.03, 6);
  });
});

it("weighs the match against the legal limits", () => {
  const upTo = (percent: number, share: number) => [
    { percent: share, upTo: percent },
  ];
  const capped = projectPlan({
    ...example,
    pay: 500_000,
    contribution: 5,
    match: upTo(6, 50),
  });
  expect(capped.years[0].employer).toBe(11_250);
  expect(capped.missedMatch).toBe(0);
  expect(capped.cappedMatch).toBe(0);
  const limited = projectPlan({
    ...example,
    pay: 300_000,
    contribution: 10,
    match: upTo(10, 100),
  });
  expect(limited.missedMatch).toBe(0);
  expect(limited.cappedMatch).toBeCloseTo(30_000 - limited.years[0].own, 6);
});
