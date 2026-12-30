import { describe, expect, it } from "vitest";

import { bothUnits, MEN, menByBody, WOMEN, womenByBody } from "./logic";

describe("women's sizes", () => {
  it("lines up a UK 12 with the other countries", () => {
    expect(WOMEN.find(({ uk }) => uk === 12)).toMatchObject({
      us: 8,
      fr: 40,
      de: 38,
      it: 44,
      jp: 13,
      letter: "M",
    });
  });
  it("keeps near half the bust, the rule behind European numbers", () => {
    for (const row of WOMEN.filter(({ uk }) => uk <= 20))
      expect(Math.abs(row.bust / 2 - row.it)).toBeLessThanOrEqual(3);
  });
  it("sizes by the largest measurement", () => {
    const answer = womenByBody({ bust: 91, waist: 75, hips: 106 });
    expect(answer).toMatchObject({
      size: { uk: 14 },
      parts: [{ size: { uk: 12 } }, { size: { uk: 12 } }, { size: { uk: 14 } }],
    });
    expect(womenByBody({})).toBeUndefined();
    expect(womenByBody({ bust: 200 })).toBe("outside");
  });
});

describe("men's sizes", () => {
  it("pairs inches with European numbers", () => {
    /** Finds the European number for a size in inches. */
    const eu = (garment: keyof typeof MEN, inches: number) =>
      MEN[garment].find((size) => size.inches === inches)?.eu;
    expect(eu("jacket", 40)).toBe(50);
    expect(eu("trousers", 32)).toBe(48);
    expect(eu("shirt", 15.5)).toBe(39);
    expect(eu("shirt", 16)).toBe(41);
  });
  it("sizes a body in centimetres", () => {
    expect(menByBody("jacket", 102)).toMatchObject({ inches: 40, letter: "M" });
    expect(menByBody("trousers", 86)?.inches).toBe(34);
    expect(menByBody("shirt", 60)).toBeUndefined();
  });
  it("writes both units", () => {
    expect(bothUnits(90)).toBe("90 cm (35.5 in)");
  });
});
