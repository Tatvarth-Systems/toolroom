import { describe, expect, it } from "vitest";

import { planNps, type NpsPlan } from "./logic";

const plan: NpsPlan = {
  monthly: 10_000,
  raise: 0,
  balance: 0,
  rate: 12,
  years: 1,
  annuityPercent: 40,
  annuityRate: 6,
};

describe("planNps", () => {
  it("adds growth to every monthly payment", () => {
    const { balance, paid } = planNps(plan);
    expect(paid).toBe(120_000);
    // 10,000 × ((1.01^12 − 1) ÷ 0.01) × 1.01
    expect(balance).toBeCloseTo(128_093.28, 1);
  });

  it("splits the savings into money and a pension", () => {
    const answer = planNps({ ...plan, monthly: 0, rate: 0, balance: 1e7 });
    expect(answer).toMatchObject({
      annuity: 4_000_000,
      lumpSum: 6_000_000,
      taxed: 0,
      pension: 20_000,
    });
  });

  it("marks the part of a larger lump sum that has no exemption", () => {
    const answer = planNps({
      ...plan,
      monthly: 0,
      rate: 0,
      balance: 1e7,
      annuityPercent: 20,
    });
    expect(answer.lumpSum).toBe(8_000_000);
    expect(answer.taxed).toBe(2_000_000);
  });

  it("raises the payment each year", () => {
    expect(planNps({ ...plan, raise: 10, years: 2 }).paid).toBeCloseTo(252_000);
  });
});

describe("examples on the page", () => {
  it.each([
    [20, 11_976_496, 2_994_124, 14_971],
    [40, 8_982_372, 0, 29_941],
    [100, 0, 0, 74_853],
  ])(
    "splits the savings with %i%% for the pension",
    (share, money, taxed, pension) => {
      const answer = planNps({
        monthly: 5_000,
        raise: 5,
        balance: 0,
        rate: 9,
        years: 30,
        annuityPercent: share,
        annuityRate: 6,
      });
      expect(
        [answer.balance, answer.lumpSum, answer.taxed, answer.pension].map(
          Math.round,
        ),
      ).toEqual([14_970_620, money, taxed, pension]);
    },
  );

  it("turns the pension into today's prices", () => {
    expect(Math.round(29_941 / 1.06 ** 30 / 100) * 100).toBe(5_200);
  });
});
