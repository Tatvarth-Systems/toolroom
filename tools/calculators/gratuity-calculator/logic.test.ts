import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";

import {
  findGratuity,
  gratuityWages,
  paidYears,
  serviceBetween,
} from "./logic";

const between = (from: string, to: string) =>
  serviceBetween(parseDay(from)!, parseDay(to)!);

describe("serviceBetween", () => {
  it("counts the last day", () => {
    expect(between("2020-04-01", "2026-03-31")).toEqual({
      years: 6,
      months: 0,
      days: 0,
    });
    expect(between("2020-01-31", "2026-10-15")).toEqual({
      years: 6,
      months: 8,
      days: 16,
    });
  });
});

describe("paidYears", () => {
  it("rounds up only above six months", () => {
    expect(paidYears({ years: 7, months: 6, days: 0 }, "leaving")).toBe(7);
    expect(paidYears({ years: 7, months: 6, days: 1 }, "leaving")).toBe(8);
    expect(paidYears({ years: 10, months: 7, days: 0 }, "disablement")).toBe(
      11,
    );
  });

  it("pays part years by the month after death and on fixed-term contracts", () => {
    expect(paidYears({ years: 1, months: 3, days: 0 }, "death")).toBe(1.25);
    expect(paidYears({ years: 1, months: 6, days: 0 }, "fixed-term")).toBe(1.5);
  });
});

describe("gratuityWages", () => {
  it("lifts a low basic pay to half of the whole pay", () => {
    // The Ministry's example: ₹60,000 in all, ₹20,000 basic, wages of ₹30,000.
    expect(gratuityWages(20_000, 60_000)).toBe(30_000);
    expect(gratuityWages(40_000, 60_000)).toBe(40_000);
    expect(gratuityWages(40_000)).toBe(40_000);
  });
});

describe("findGratuity", () => {
  it("pays fifteen days of a 26-day month for each year", () => {
    const answer = findGratuity(
      { years: 9, months: 7, days: 0 },
      "leaving",
      52_000,
    );
    expect(answer).toMatchObject({ years: 10, amount: 300_000, status: "due" });
  });

  it("stops at ₹20 lakh", () => {
    expect(
      findGratuity({ years: 30, months: 0, days: 0 }, "leaving", 260_000),
    ).toMatchObject({ full: 4_500_000, amount: 2_000_000, capped: true });
  });

  it.each([
    [4, 7, "leaving", "too-short"],
    [4, 8, "leaving", "disputed"],
    [5, 0, "leaving", "due"],
    [0, 11, "fixed-term", "too-short"],
    [1, 0, "fixed-term", "due"],
    [0, 3, "death", "due"],
    [0, 3, "disablement", "due"],
  ] as const)("%d years %d months, %s: %s", (years, months, ending, status) => {
    expect(
      findGratuity({ years, months, days: 0 }, ending, 26_000).status,
    ).toBe(status);
  });
});

describe("examples on the page", () => {
  it("pays ten years for 9 years, 6 months and 20 days", () => {
    const service = between("2017-06-12", "2026-12-31");
    expect(service).toEqual({ years: 9, months: 6, days: 20 });
    expect(Math.round(findGratuity(service, "leaving", 45_000).amount)).toBe(
      259_615,
    );
  });

  it.each([
    [20_000, 173_077],
    [30_000, 173_077],
    [40_000, 230_769],
  ])("basic pay of %d out of 60,000", (basic, amount) => {
    const service = { years: 10, months: 0, days: 0 };
    const wages = gratuityWages(basic, 60_000);
    expect(Math.round(findGratuity(service, "leaving", wages).amount)).toBe(
      amount,
    );
  });
});
