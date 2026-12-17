import { describe, expect, it } from "vitest";

import { calculateLtv, type LtvInput } from "./logic";

const example: LtvInput = {
  buying: { kind: "repeat", orderValue: 900, ordersPerYear: 4, years: 2 },
  margin: 50,
  spend: 60_000,
  newCustomers: 100,
};

describe("calculateLtv", () => {
  it("values a repeat buyer in profit, not sales (the example on the page)", () => {
    expect(calculateLtv(example)).toEqual({
      monthlyProfit: 150,
      lifetimeMonths: 24,
      lifetimeSales: 7200,
      ltv: 3600,
      cac: 600,
      ratio: 6,
      paybackMonths: 4,
    });
  });

  it("finds how long a subscriber stays from the churn", () => {
    const buying = { kind: "subscription", monthlyFee: 500, churn: 5 } as const;
    expect(calculateLtv({ ...example, buying, margin: 80 })).toMatchObject({
      lifetimeMonths: 20,
      monthlyProfit: 400,
      ltv: 8000,
      paybackMonths: 1.5,
    });
  });

  it("works without spend, and with free or worthless customers", () => {
    expect(calculateLtv({ ...example, spend: undefined })).toMatchObject({
      ltv: 3600,
      cac: undefined,
      ratio: undefined,
    });
    expect(calculateLtv({ ...example, newCustomers: 0 }).cac).toBeUndefined();
    expect(calculateLtv({ ...example, spend: 0 })).toMatchObject({
      cac: 0,
      ratio: undefined,
      paybackMonths: 0,
    });
    expect(
      calculateLtv({ ...example, margin: 0 }).paybackMonths,
    ).toBeUndefined();
  });
});
