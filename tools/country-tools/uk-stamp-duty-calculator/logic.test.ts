import { describe, expect, it } from "vitest";

import { pounds } from "../_kit/uk";
import { content } from "./content";
import { calculateStampDuty, type Buyer, type Nation } from "./logic";

/** Works out the tax for a price. */
const tax = (
  nation: Nation,
  buyer: Buyer,
  price: number,
  nonResident = false,
) => calculateStampDuty({ nation, buyer, price, nonResident }).total;

describe("calculateStampDuty", () => {
  it("matches the examples on GOV.UK", () => {
    expect(tax("england", "home", 295_000)).toBe(4750);
    expect(tax("england", "first", 500_000)).toBe(10_000);
    expect(tax("england", "home", 280_000)).toBe(4000);
  });

  it("matches the table in the text", () => {
    for (const [text, ...amounts] of content.sections[0].table!.rows) {
      const price = Number(text.replace(/[£,]/g, ""));
      expect(
        (["england", "scotland", "wales"] as const).map((nation) =>
          pounds(tax(nation, "home", price)),
        ),
      ).toEqual(amounts);
    }
  });

  it("reaches every band", () => {
    expect(tax("england", "home", 925_000)).toBe(36_250);
    expect(tax("england", "home", 1_500_000)).toBe(93_750);
    expect(tax("england", "home", 2_000_000)).toBe(153_750);
    expect(tax("scotland", "home", 850_000)).toBe(60_350);
    expect(tax("wales", "home", 2_000_000)).toBe(171_750);
    expect(tax("wales", "additional", 2_000_000)).toBe(271_200);
  });

  it("gives first-time buyers relief only up to the limit", () => {
    expect(tax("england", "first", 300_000)).toBe(0);
    expect(tax("england", "first", 500_001)).toBe(15_000);
    expect(tax("scotland", "first", 175_000)).toBe(0);
    expect(
      tax("scotland", "home", 400_000) - tax("scotland", "first", 400_000),
    ).toBe(600);
    expect(tax("wales", "first", 300_000)).toBe(tax("wales", "home", 300_000));
    expect(
      calculateStampDuty({
        nation: "england",
        buyer: "first",
        price: 120_000,
        nonResident: false,
      }).relief,
    ).toBe(false);
  });

  it("adds the charge for second homes from £40,000", () => {
    expect(tax("england", "additional", 300_000)).toBe(20_000);
    expect(tax("scotland", "additional", 300_000)).toBe(28_600);
    expect(tax("wales", "additional", 300_000)).toBe(19_950);
    for (const nation of ["england", "scotland", "wales"] as const) {
      expect(tax(nation, "additional", 39_999)).toBe(0);
      expect(tax(nation, "additional", 40_000)).toBeGreaterThan(0);
    }
  });

  it("adds 2 points for buyers from abroad in England only", () => {
    expect(tax("england", "home", 300_000, true)).toBe(11_000);
    expect(tax("england", "additional", 300_000, true)).toBe(26_000);
    expect(tax("scotland", "home", 300_000, true)).toBe(4600);
    expect(tax("wales", "home", 300_000, true)).toBe(4500);
  });
});
