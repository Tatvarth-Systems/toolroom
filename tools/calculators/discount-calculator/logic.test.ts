import { describe, expect, it } from "vitest";

import { applyOffers, type Offer } from "./logic";

/** Builds a percentage offer. */
const percent = (value: number, cap?: number): Offer => ({
  kind: "percent",
  value,
  cap,
});
/** Builds a fixed amount offer. */
const amount = (value: number): Offer => ({ kind: "amount", value });

describe("applyOffers", () => {
  // Every example in the article.
  it.each<[string, Offer[], number, number]>([
    ["50% + 20%", [percent(50), percent(20)], 800, 60],
    ["20% + 50%", [percent(20), percent(50)], 800, 60],
    ["30% + 10%", [percent(30), percent(10)], 1260, 37],
    ["60% + 10%", [percent(60), percent(10)], 720, 64],
    ["10% then ₹200", [percent(10), amount(200)], 1600, 20],
    ["₹200 then 10%", [amount(200), percent(10)], 1620, 19],
  ])("%s on ₹2,000", (_, offers, total, off) => {
    const answer = applyOffers(2000, offers);
    expect(answer.total).toBeCloseTo(total, 8);
    expect(answer.percentOff).toBeCloseTo(off, 8);
  });

  it("holds a percentage at its limit", () => {
    const { steps, total } = applyOffers(2999, [percent(40), percent(10, 150)]);
    expect(steps.map(({ capped }) => capped)).toEqual([false, true]);
    expect(steps[0].after).toBeCloseTo(1799.4, 8);
    expect(total).toBeCloseTo(1649.4, 8);
    expect((150 / steps[0].after) * 100).toBeCloseTo(8.3, 1);
    expect(applyOffers(1500, [percent(10, 150)]).steps[0].capped).toBe(false);
  });

  it("never goes below zero and adds tax last", () => {
    expect(applyOffers(100, [amount(500)])).toMatchObject({
      total: 0,
      saved: 100,
      percentOff: 100,
    });
    expect(applyOffers(100, [percent(50)], 8).total).toBeCloseTo(54, 8);
    expect(applyOffers(100, [])).toMatchObject({ total: 100, saved: 0 });
  });

  it("finds the discount between two prices", () => {
    expect(applyOffers(2999, [amount(1200)]).percentOff).toBeCloseTo(40.01, 2);
  });
});
