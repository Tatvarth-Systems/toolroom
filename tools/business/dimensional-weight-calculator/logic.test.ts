import { describe, expect, it } from "vitest";

import { billParcel, freeVolume, RULES, type Parcel } from "./logic";

/** Finds a carrier's rule. */
const rule = (value: string) => RULES.find((item) => item.value === value)!;

/** Makes one parcel in inches and pounds. */
const box = (
  length: number,
  width: number,
  height: number,
  weight: number,
  more: Partial<Parcel> = {},
): Parcel => ({
  length,
  width,
  height,
  weight,
  count: 1,
  system: "us",
  ...more,
});

describe("billParcel", () => {
  it("gives the example on the page", () => {
    const billed = billParcel(rule("ups"), box(18, 14, 12, 9));
    expect(billed).toMatchObject({ volume: 3024, size: 22, actual: 9 });
    expect(billed).toMatchObject({ each: 22, bySize: true });
    expect(billed.sizeExact).toBeCloseTo(21.76, 2);
  });

  it("rounds sides up, but not a whole inch with a binary error", () => {
    expect(billParcel(rule("fedex"), box(12, 12, 12, 1)).each).toBe(13);
    expect(billParcel(rule("fedex"), box(12.2, 12.2, 12.2, 1)).each).toBe(16);
    expect(
      billParcel(rule("fedex"), box(0.1 + 0.2 + 11.7, 12, 12, 1)).sides[0],
    ).toBe(12);
  });

  it("ignores size at USPS up to one cubic foot and stops at 70 lb", () => {
    expect(billParcel(rule("usps"), box(12, 10, 8, 3)).each).toBe(3);
    expect(billParcel(rule("ups"), box(12, 10, 8, 3)).each).toBe(7);
    expect(billParcel(rule("usps"), box(12, 12, 12, 3)).each).toBe(3);
    expect(billParcel(rule("usps"), box(12.2, 12.2, 12.2, 3)).each).toBe(16);
    expect(billParcel(rule("usps"), box(30, 30, 30, 10)).each).toBe(70);
  });

  it("works in centimeters, to half a kilogram", () => {
    const billed = billParcel(
      rule("dhl"),
      box(45, 35, 30, 4, { system: "metric" }),
    );
    expect(billed).toMatchObject({ unit: "kg", size: 9.5, each: 9.5 });
  });

  it("turns metric figures into inches for USPS", () => {
    const billed = billParcel(
      rule("usps"),
      box(45.72, 35.56, 30.48, 4.0823313, { system: "metric" }),
    );
    expect(billed).toMatchObject({ unit: "lb", sides: [18, 14, 12] });
    expect(billed).toMatchObject({ actual: 9, each: 22 });
  });

  it("counts couriers per parcel and air freight per shipment", () => {
    const three = box(12.2, 12.2, 12.2, 3, { count: 3 });
    expect(billParcel(rule("ups"), three).total).toBe(48);
    // 3 × 1,815.85 ÷ 166 = 32.8, without rounding each side or each box.
    expect(billParcel(rule("air"), three).total).toBe(33);
  });

  it("knows the size at which the weight takes over", () => {
    const ups = rule("ups");
    const free = freeVolume(ups, billParcel(ups, box(18, 14, 12, 9)));
    expect(free).toBe(1251);
    const usps = rule("usps");
    expect(freeVolume(usps, billParcel(usps, box(18, 14, 12, 9)))).toBe(1728);
  });
});
