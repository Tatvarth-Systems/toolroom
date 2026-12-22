import { describe, expect, it } from "vitest";

import { findAmount, findFlatPayment, findMonths, findPayment } from "./logic";

describe("findPayment", () => {
  // The table and examples in the article.
  it.each([
    [8.5, 10, 61993, 2439141],
    [8.5, 15, 49237, 3862656],
    [8.5, 20, 43391, 5413879],
    [8.5, 25, 40261, 7078406],
    [8.5, 30, 38446, 8840443],
    [8, 20, 41822, 5037281],
    [9, 20, 44986, 5796711],
  ])("₹50 lakh at %d%% for %d years", (rate, years, payment, interest) => {
    const answer = findPayment(5000000, rate, years * 12);
    expect(Math.round(answer.payment)).toBe(payment);
    expect(Math.round(answer.interest)).toBe(interest);
    expect(answer.rows).toHaveLength(years * 12);
  });

  it("splits the first EMI as the article says", () => {
    const [first] = findPayment(5000000, 8.5, 240).rows;
    expect(Math.round(first.interest)).toBe(35417);
    expect(Math.floor(first.principal)).toBe(7974);
  });
});

describe("findFlatPayment", () => {
  it("charges interest on the full amount and finds the matching reducing rate", () => {
    const flat = findFlatPayment(500000, 10, 36);
    expect(Math.round(flat.payment)).toBe(18056);
    expect(flat.interest).toBeCloseTo(150000, 1);
    expect(flat.rate * 1200).toBeCloseTo(17.92, 2);
    expect(Math.round(findPayment(500000, 10, 36).payment)).toBe(16134);
  });

  it("copes with no interest", () => {
    const flat = findFlatPayment(1200, 0, 12);
    expect(flat).toMatchObject({ payment: 100, rate: 0, interest: 0 });
    expect(flat.rows).toHaveLength(12);
  });
});

describe("working backwards", () => {
  it("finds the loan an EMI can carry", () => {
    const { amount } = findAmount(30000, 8.5, 240);
    expect(Math.round(amount)).toBe(3456925);
    expect(findPayment(amount, 8.5, 240).payment).toBeCloseTo(30000, 4);
    expect(findAmount(100, 0, 12).amount).toBeCloseTo(1200, 8);
  });

  it("finds the time, or explains why there is none", () => {
    expect(findMonths(5000000, 8.5, 50000).answer?.rows).toHaveLength(175);
    expect(findMonths(5000000, 8.5, 35000).error).toMatch(/interest/);
    expect(findMonths(5000000, 8.5, 35500).error).toMatch(/50 years/);
  });
});
