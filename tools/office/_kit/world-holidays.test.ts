import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";

import {
  easterSunday,
  holidaysBetween,
  publicHolidays,
  REGIONS,
  type RegionId,
} from "./world-holidays";

/** Lists the weekdays off in a year as MM-DD, the way official lists print them. */
const weekdaysOff = (region: RegionId, year: number): string[] => [
  ...new Set(
    publicHolidays(region, year)
      .map(({ day }) => toIsoDate(day))
      .filter((iso) => ![0, 6].includes(new Date(iso).getUTCDay()))
      .map((iso) => iso.slice(5)),
  ),
];

describe("easterSunday", () => {
  it.each([
    "2024-03-31",
    "2025-04-20",
    "2026-04-05",
    "2027-03-28",
    "2038-04-25",
  ])("finds %s", (iso) =>
    expect(toIsoDate(easterSunday(Number(iso.slice(0, 4))))).toBe(iso),
  );
});

describe("United States", () => {
  // The schedules of the Office of Personnel Management.
  it("matches the federal list", () => {
    expect(weekdaysOff("us", 2027).join(" ")).toBe(
      "01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 11-11 11-25 12-24 12-31",
    );
    expect(weekdaysOff("us", 2028).join(" ")).toBe(
      "01-17 02-21 05-29 06-19 07-04 09-04 10-09 11-10 11-23 12-25",
    );
  });

  it("names the real day and the day off", () => {
    expect(
      publicHolidays("us", 2027)
        .filter(({ name }) => name.startsWith("Independence"))
        .map(({ day, name }) => [toIsoDate(day), name]),
    ).toEqual([
      ["2027-07-04", "Independence Day"],
      ["2027-07-05", "Independence Day (observed)"],
    ]);
  });
});

describe("United Kingdom", () => {
  // Copied from gov.uk/bank-holidays.json on 29 December 2026.
  it.each([
    ["gb-eng", 2027, "01-01 03-26 03-29 05-03 05-31 08-30 12-27 12-28"],
    ["gb-eng", 2028, "01-03 04-14 04-17 05-01 05-29 08-28 12-25 12-26"],
    ["gb-eng", 2029, "01-01 03-30 04-02 05-07 05-28 08-27 12-25 12-26"],
    ["gb-sct", 2027, "01-01 01-04 03-26 05-03 05-31 08-02 11-30 12-27 12-28"],
    ["gb-sct", 2028, "01-03 01-04 04-14 05-01 05-29 08-07 11-30 12-25 12-26"],
    ["gb-sct", 2029, "01-01 01-02 03-30 05-07 05-28 08-06 11-30 12-25 12-26"],
    [
      "gb-nir",
      2027,
      "01-01 03-17 03-26 03-29 05-03 05-31 07-12 08-30 12-27 12-28",
    ],
    [
      "gb-nir",
      2028,
      "01-03 03-17 04-14 04-17 05-01 05-29 07-12 08-28 12-25 12-26",
    ],
    [
      "gb-nir",
      2029,
      "01-01 03-19 03-30 04-02 05-07 05-28 07-12 08-27 12-25 12-26",
    ],
  ] as const)("matches GOV.UK for %s in %d", (region, year, days) =>
    expect(weekdaysOff(region, year).join(" ")).toBe(days),
  );

  it("moves Christmas past Boxing Day when it is a Sunday", () =>
    // In 2022 the substitute day for Christmas was Tuesday the 27th.
    expect(weekdaysOff("gb-eng", 2022).slice(-2)).toEqual(["12-26", "12-27"]));
});

describe("Canada", () => {
  it.each([
    ["ca", 10],
    ["ca-on", 9],
    ["ca-qc", 8],
    ["ca-bc", 11],
    ["ca-ab", 9],
  ] as const)("gives %s its %d days", (region, count) =>
    expect(publicHolidays(region, 2027)).toHaveLength(count),
  );

  it("moves Canada Day and Quebec's holiday from a Sunday to Monday", () => {
    // Both are Sundays in 2029.
    expect(weekdaysOff("ca-qc", 2029)).toEqual(
      expect.arrayContaining(["06-25", "07-02"]),
    );
    for (const region of ["ca", "ca-on", "ca-bc", "ca-ab"] as const) {
      expect(weekdaysOff(region, 2029)).toContain("07-02");
      expect(weekdaysOff(region, 2028)).not.toContain("07-02");
    }
  });

  it("has Truth and Reconciliation Day in British Columbia from 2023", () => {
    expect(weekdaysOff("ca-bc", 2022)).not.toContain("09-30");
    expect(weekdaysOff("ca", 2022)).toContain("09-30");
    expect(weekdaysOff("ca-bc", 2024)).toContain("09-30");
  });

  it("matches the dates that Alberta publishes", () => {
    /** Lists all dates of a year in Alberta. */
    const dates = (year: number) =>
      publicHolidays("ca-ab", year)
        .map(({ day }) => toIsoDate(day).slice(5))
        .join(" ");
    expect(dates(2026)).toBe(
      "01-01 02-16 04-03 05-18 07-01 09-07 10-12 11-11 12-25",
    );
    expect(dates(2027)).toBe(
      "01-01 02-15 03-26 05-24 07-01 09-06 10-11 11-11 12-25",
    );
    expect(dates(2028)).toBe(
      "01-01 02-21 04-14 05-22 07-01 09-04 10-09 11-11 12-25",
    );
  });
});

describe("Australia", () => {
  // The guide of the Fair Work Ombudsman for 2027, without part-days and local shows.
  it.each([
    ["au-nsw", "01-01 01-26 03-26 03-29 04-26 06-14 10-04 12-27 12-28"],
    ["au-vic", "01-01 01-26 03-08 03-26 03-29 06-14 11-02 12-27 12-28"],
    ["au-qld", "01-01 01-26 03-26 03-29 04-26 05-03 10-04 12-27 12-28"],
    ["au-wa", "01-01 01-26 03-01 03-26 03-29 04-26 06-07 09-27 12-27 12-28"],
    ["au-sa", "01-01 01-26 03-08 03-26 03-29 06-14 10-04 12-27 12-28"],
    ["au-tas", "01-01 01-26 03-08 03-26 03-29 06-14 12-27 12-28"],
    [
      "au-act",
      "01-01 01-26 03-08 03-26 03-29 04-26 05-31 06-14 10-04 12-27 12-28",
    ],
    ["au-nt", "01-01 01-26 03-26 03-29 04-26 05-03 06-14 08-02 12-27 12-28"],
  ] as const)("matches Fair Work for %s", (region, days) =>
    expect(weekdaysOff(region, 2027).join(" ")).toBe(days),
  );
});

describe("holidaysBetween", () => {
  /** Reads a date that is known to be good. */
  const day = (iso: string) => parseDay(iso) ?? 0;

  it("crosses the end of a year and names years it doesn't know", () => {
    const { holidays, missing } = holidaysBetween(
      "gb-eng",
      day("2027-12-20"),
      day("2028-01-10"),
    );
    expect(holidays.map(({ name }) => name)).toEqual([
      "Christmas Day",
      "Boxing Day",
      "Christmas Day (substitute day)",
      "Boxing Day (substitute day)",
      "New Year's Day",
      "New Year's Day (substitute day)",
    ]);
    expect(missing).toEqual([]);
    expect(
      holidaysBetween("au-wa", day("2027-12-30"), day("2028-01-02")).missing,
    ).toEqual([2028]);
    expect(
      holidaysBetween("in", day("2027-01-20"), day("2027-01-30")).holidays,
    ).toHaveLength(1);
  });

  it("keeps every list in order and inside its year", () => {
    for (const { value } of REGIONS) {
      const days = publicHolidays(value, 2027).map(({ day }) => day);
      expect(days).toEqual([...days].sort((a, b) => a - b));
      expect(toIsoDate(days[0]).slice(0, 4)).toBe("2027");
      expect(publicHolidays(value, 2050)).toEqual([]);
    }
  });
});

it("has the UK's single-year bank holidays", () => {
  expect(weekdaysOff("gb-eng", 2022).join(" ")).toBe(
    "01-03 04-15 04-18 05-02 06-02 06-03 08-29 09-19 12-26 12-27",
  );
  expect(weekdaysOff("gb-nir", 2023)).toContain("05-08");
  expect(weekdaysOff("gb-sct", 2026)).toContain("06-15");
  expect(weekdaysOff("gb-eng", 2026)).not.toContain("06-15");
});
