import { describe, expect, it } from "vitest";

import { calculateTds, type TdsInput } from "./logic";
import { findTdsRule, TDS_RULES } from "./rules";

/** Runs the calculator for one kind of payment with sensible defaults. */
const run = (id: string, input: Partial<TdsInput>) =>
  calculateTds({
    rule: findTdsRule(id),
    payee: "other",
    hasPan: true,
    earlier: 0,
    alreadyDeducted: 0,
    months: 1,
    ...input,
  })!;

describe("calculateTds", () => {
  it("charges contractors 1% or 2% depending on who they are", () => {
    expect(run("contractor", { amount: 200000, payee: "individual" }).tds).toBe(
      2000,
    );
    expect(run("contractor", { amount: 200000 }).tds).toBe(4000);
  });

  it("applies both contractor limits", () => {
    expect(run("contractor", { amount: 30000 }).due).toBe(false);
    expect(run("contractor", { amount: 30001 })).toMatchObject({
      due: true,
      taxable: 30001,
    });
    // Four bills of ₹25,000 reach ₹1,00,000 exactly: still within the limit.
    expect(run("contractor", { amount: 25000, earlier: 75000 }).due).toBe(
      false,
    );
  });

  it("catches up on earlier payments once the year's total passes the limit", () => {
    expect(run("contractor", { amount: 25000, earlier: 100000 })).toMatchObject(
      { taxable: 125000, taxableEarlier: 100000, tds: 2500 },
    );
    expect(
      run("professional", { amount: 20000, earlier: 45000 }),
    ).toMatchObject({ due: true, taxable: 65000, tds: 6500 });
  });

  it("gives the figures quoted on the page", () => {
    expect(run("professional", { amount: 35000 }).due).toBe(false);
    expect(run("professional", { amount: 40000, earlier: 35000 }).tds).toBe(
      7500,
    );
  });

  it("takes off TDS that was already deducted", () => {
    expect(
      run("professional", {
        amount: 40000,
        earlier: 60000,
        alreadyDeducted: 6000,
      }).tds,
    ).toBe(4000);
  });

  it("starts above the limit, not at it", () => {
    expect(run("professional", { amount: 50000 }).due).toBe(false);
    expect(run("professional", { amount: 50001 }).due).toBe(true);
  });

  it("taxes only the excess on goods", () => {
    expect(run("goods", { amount: 6000000 })).toMatchObject({
      taxable: 1000000,
      tds: 1000,
    });
    expect(
      run("goods", { amount: 1000000, earlier: 6000000, alreadyDeducted: 1000 })
        .tds,
    ).toBe(1000);
  });

  it("looks at one month's rent and deducts on all the months", () => {
    expect(run("rent-building", { amount: 50000 }).due).toBe(false);
    expect(run("rent-building", { amount: 60000, months: 3 })).toMatchObject({
      payment: 180000,
      tds: 18000,
    });
    expect(run("rent-individual", { amount: 60000, months: 12 }).tds).toBe(
      14400,
    );
  });

  it("caps a tenant's TDS at one month's rent when the landlord has no PAN", () => {
    expect(
      run("rent-individual", { amount: 60000, months: 12, hasPan: false }).tds,
    ).toBe(60000);
  });

  it("includes a property of exactly ₹50 lakh", () => {
    expect(run("property", { amount: 5000000 }).tds).toBe(50000);
    expect(run("property", { amount: 4999999 }).due).toBe(false);
  });

  it("uses 20% without a PAN, or 5% for goods and marketplaces", () => {
    expect(run("commission", { amount: 50000, hasPan: false })).toMatchObject({
      rate: 20,
      raisedForNoPan: true,
      tds: 10000,
    });
    expect(run("goods", { amount: 6000000, hasPan: false }).tds).toBe(50000);
    expect(run("marketplace", { amount: 10000, hasPan: false }).tds).toBe(500);
  });

  it("uses a lower-deduction certificate only when there is a PAN", () => {
    expect(
      run("professional", { amount: 100000, certificateRate: 2 }).tds,
    ).toBe(2000);
    expect(
      run("professional", { amount: 100000, certificateRate: 0 }).tds,
    ).toBe(0);
    expect(
      run("professional", {
        amount: 100000,
        certificateRate: 2,
        hasPan: false,
      }).tds,
    ).toBe(20000);
  });

  it("leaves out small marketplace sellers with a PAN", () => {
    expect(
      run("marketplace", { amount: 500000, payee: "individual" }).due,
    ).toBe(false);
    expect(run("marketplace", { amount: 500000 }).tds).toBe(500);
  });

  it("waits for an amount", () => {
    expect(
      calculateTds({
        rule: TDS_RULES[0],
        payee: "other",
        hasPan: true,
        earlier: 0,
        alreadyDeducted: 0,
        months: 1,
      }),
    ).toBeUndefined();
  });
});

describe("TDS_RULES", () => {
  it("has unique ids and names", () => {
    expect(new Set(TDS_RULES.map((rule) => rule.id)).size).toBe(
      TDS_RULES.length,
    );
    expect(new Set(TDS_RULES.map((rule) => rule.name)).size).toBe(
      TDS_RULES.length,
    );
  });
});
