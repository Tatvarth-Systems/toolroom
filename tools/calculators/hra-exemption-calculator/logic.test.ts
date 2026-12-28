import { describe, expect, it } from "vitest";

import { exemptPart, usefulRent, wholeYear, type Stretch } from "./logic";

const pune: Stretch = {
  months: 12,
  salary: 50_000,
  hra: 25_000,
  rent: 22_000,
  halfCity: true,
};

describe("exemptPart", () => {
  it("takes the least of the three amounts", () => {
    expect(exemptPart(pune)).toEqual({
      received: 300_000,
      overTenth: 204_000,
      share: 300_000,
      exempt: 204_000,
      decidedBy: "overTenth",
    });
  });

  it("uses 40% outside the eight cities", () => {
    expect(
      exemptPart({ ...pune, rent: 40_000, halfCity: false }),
    ).toMatchObject({ share: 240_000, exempt: 240_000, decidedBy: "share" });
  });

  it("gives nothing when rent is under a tenth of the salary", () => {
    expect(exemptPart({ ...pune, rent: 4_000 }).exempt).toBe(0);
  });
});

describe("usefulRent", () => {
  it("is the rent at which the exemption stops growing", () => {
    const rent = usefulRent(pune);
    expect(rent).toBe(30_000);
    const at = (value: number) => exemptPart({ ...pune, rent: value }).exempt;
    expect(at(rent + 5_000)).toBe(at(rent));
    expect(at(rent - 1_000)).toBeLessThan(at(rent));
  });
});

describe("wholeYear", () => {
  it("adds stretches worked out one by one", () => {
    const year = wholeYear([
      { ...pune, months: 5 },
      { ...pune, months: 7, rent: 14_000, halfCity: false },
    ]);
    expect(year).toMatchObject({
      months: 12,
      rent: 208_000,
      received: 300_000,
      exempt: 85_000 + 63_000,
      taxable: 152_000,
    });
  });
});
