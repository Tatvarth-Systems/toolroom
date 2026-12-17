import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";
import { roundTo } from "@/lib/money";

import { BANK_RATES } from "./bank-rates";
import {
  bankRateOn,
  calculateMsmeInterest,
  coveredByRateList,
  findDueDay,
} from "./logic";

/** Reads a date that is known to be valid. */
const day = (iso: string): number => parseDay(iso)!;

describe("findDueDay", () => {
  it("allows 15 days with no written agreement", () => {
    expect(toIsoDate(findDueDay(day("2026-06-01")))).toBe("2026-06-16");
  });

  it("uses the agreed days but never more than 45", () => {
    expect(toIsoDate(findDueDay(day("2026-06-01"), 30))).toBe("2026-07-01");
    expect(toIsoDate(findDueDay(day("2026-06-01"), 90))).toBe("2026-07-16");
  });
});

describe("bankRateOn", () => {
  it("changes on the day RBI's circular took effect", () => {
    expect(bankRateOn(day("2026-12-03"))).toBe(5.75);
    expect(bankRateOn(day("2026-12-04"))).toBe(6.25);
    expect(bankRateOn(day("2027-06-01"))).toBe(6.25);
    expect(bankRateOn(day("2020-05-21"))).toBeUndefined();
  });

  it("has valid dates in order", () => {
    const days = BANK_RATES.map((entry) => day(entry.from));
    expect([...days].sort((a, b) => a - b)).toEqual(days);
  });
});

describe("calculateMsmeInterest", () => {
  it("compounds whole months at three times the Bank Rate", () => {
    // Accepted 1 Jan, due 16 Jan, so interest runs 17 Jan to 16 Apr: exactly three months.
    const result = calculateMsmeInterest({
      amount: 100000,
      acceptedOn: day("2026-01-01"),
      paidOn: day("2026-04-16"),
      bankRate: 6,
    });
    expect(result.daysLate).toBe(90);
    expect(result.periods).toHaveLength(3);
    expect(roundTo(result.total)).toBe(roundTo(100000 * 1.015 ** 3));
  });

  it("charges a part month by its days", () => {
    const result = calculateMsmeInterest({
      amount: 100000,
      acceptedOn: day("2026-01-01"),
      paidOn: day("2026-01-31"),
      bankRate: 6,
    });
    expect(result.daysLate).toBe(15);
    expect(roundTo(result.interest)).toBe(roundTo((1500 * 15) / 31));
  });

  it("charges nothing up to the due day and one day's interest after it", () => {
    const input = { amount: 100000, acceptedOn: day("2026-06-01") };
    expect(
      calculateMsmeInterest({ ...input, paidOn: day("2026-06-16") }),
    ).toMatchObject({ daysLate: 0, interest: 0, periods: [] });
    expect(
      calculateMsmeInterest({ ...input, paidOn: day("2026-06-17") }).daysLate,
    ).toBe(1);
  });

  it("follows the Bank Rate when it changes part way through a month", () => {
    // 1 Dec to 10 Dec 2026: three days at 5.75% and seven at 6.25%.
    const result = calculateMsmeInterest({
      amount: 100000,
      acceptedOn: day("2026-11-15"),
      paidOn: day("2026-12-10"),
    });
    expect(result.daysLate).toBe(10);
    expect(roundTo(result.periods[0].annualRate, 4)).toBe(
      roundTo(((3 * 5.75 + 7 * 6.25) / 10) * 3, 4),
    );
  });

  it("cuts a long agreed period to 45 days", () => {
    const result = calculateMsmeInterest({
      amount: 100000,
      acceptedOn: day("2026-06-01"),
      agreedDays: 90,
      paidOn: day("2026-08-30"),
    });
    expect(result.capped).toBe(true);
    expect(result.daysLate).toBe(45);
  });

  it("gives the figures quoted on the page", () => {
    const input = {
      amount: 250000,
      acceptedOn: day("2026-06-01"),
      paidOn: day("2026-12-15"),
    };
    const result = calculateMsmeInterest(input);
    expect(toIsoDate(result.dueDay)).toBe("2026-06-16");
    expect(result.daysLate).toBe(182);
    expect([result.lowestRate, result.highestRate]).toEqual([16.5, 18.75]);
    expect({
      interest: roundTo(result.interest),
      frozen: roundTo(
        calculateMsmeInterest({ ...input, bankRate: 5.5 }).interest,
      ),
      perLakhPerMonth: (100000 * 6.25 * 3) / 1200,
    }).toMatchInlineSnapshot(`
      {
        "frozen": 21224.44,
        "interest": 21743.22,
        "perLakhPerMonth": 1562.5,
      }
    `);
  });

  it("stops at a limit when the year is mistyped", () => {
    expect(
      calculateMsmeInterest({
        amount: 1000,
        acceptedOn: day("2020-06-01"),
        paidOn: day("9999-01-01"),
        bankRate: 6,
      }).periods,
    ).toHaveLength(600);
  });
});

describe("coveredByRateList", () => {
  it("needs the whole delay to fall inside the list", () => {
    expect(coveredByRateList(day("2020-05-21"))).toBe(true);
    expect(coveredByRateList(day("2020-05-20"))).toBe(false);
  });
});
