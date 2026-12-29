import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";
import { parseXml } from "@/tools/files/_kit/xml";
import { weekdayOf } from "@/tools/time/_kit/calendar";

import { roughMeasure } from "../_kit/draw";
import { GAZETTED, HOLIDAY_YEAR, RESTRICTED } from "../_kit/holidays";
import { publicHolidays } from "../_kit/world-holidays";
import {
  checkCalendar,
  drawCalendar,
  exampleCalendar,
  holidaysIn,
  MOST_MONTHS,
  readEvents,
  restoreCalendar,
  weeksOf,
} from "./logic";

const example = exampleCalendar(parseDay("2026-12-28") ?? 0);
/** Finds the weekday of a government holiday in 2027. */
const weekdayIn2027 = (name: string) => {
  const found = GAZETTED.find((holiday) => holiday.name === name);
  if (!found) throw new Error(name);
  return weekdayOf(Date.UTC(HOLIDAY_YEAR, found.month - 1, found.date) / 864e5);
};

describe("exampleCalendar", () => {
  it("offers the coming year at the end of one", () => {
    expect(example.start).toBe("2027-01");
    expect(exampleCalendar(parseDay("2027-05-04") ?? 0).start).toBe("2027-05");
  });
});

describe("readEvents", () => {
  it("reads numbers and names of months", () => {
    const { events, wrong } = readEvents(
      "14/02 Asha's birthday\n5 Jun 2027, School reopens\n1.4.2027: New year\n29/02 Leap\n14/02\tFrom Excel",
    );
    expect(wrong).toEqual([]);
    expect(events).toEqual([
      { year: undefined, month: 2, date: 14, name: "Asha's birthday" },
      { year: 2027, month: 6, date: 5, name: "School reopens" },
      { year: 2027, month: 4, date: 1, name: "New year" },
      { year: undefined, month: 2, date: 29, name: "Leap" },
      { year: undefined, month: 2, date: 14, name: "From Excel" },
    ]);
  });
  it("names lines that aren't dates", () => {
    const { wrong } = readEvents("31/02 Never\nhello\n12 Foo bar\n05/13 Late");
    expect(wrong).toHaveLength(4);
  });
});

describe("calendars abroad", () => {
  const american = exampleCalendar(parseDay("2026-12-29") ?? 0, "USD");

  it("starts in the style of the visitor's country", () => {
    expect(american).toMatchObject({
      paper: "letter",
      weekStart: 0,
      holidays: "us",
      isMonthFirst: true,
    });
    expect(exampleCalendar(20_000, "GBP")).toMatchObject({
      paper: "a4",
      weekStart: 1,
      holidays: "gb-eng",
      isMonthFirst: false,
    });
    expect(exampleCalendar(20_000, "EUR").holidays).toBe("none");
    for (const home of ["USD", "GBP", "EUR", "INR"] as const)
      expect(checkCalendar(exampleCalendar(20_820, home))).toEqual([]);
  });
  it("reads dates with the month first", () => {
    expect(
      readEvents(
        "02/14 Ana\n7/4/2027 Picnic\nFeb 14 Ana\nJun 5th, 2027 School",
        true,
      ),
    ).toEqual({
      events: [
        { year: undefined, month: 2, date: 14, name: "Ana" },
        { year: 2027, month: 7, date: 4, name: "Picnic" },
        { year: undefined, month: 2, date: 14, name: "Ana" },
        { year: 2027, month: 6, date: 5, name: "School" },
      ],
      wrong: [],
    });
    expect(readEvents("14/02 Ana", true).wrong).toEqual(["14/02 Ana"]);
  });
  it("draws foreign holidays and says when a year is unknown", () => {
    const { sheets } = drawCalendar(american, roughMeasure);
    expect(sheets[10].svg).toContain("Thanksgiving");
    expect(sheets[6].svg).toContain("Independence");
    expect(checkCalendar({ ...american, start: "2028-01" })).toEqual([]);
    expect(
      checkCalendar({ ...american, holidays: "au-wa", start: "2028-01" })[0]
        .text,
    ).toContain("aren't known yet for 2028");
  });
  it("keeps a saved region and drops an unknown one", () => {
    expect(restoreCalendar(JSON.parse(JSON.stringify(american)))).toEqual(
      american,
    );
    expect(restoreCalendar({ ...american, holidays: "mars" })?.holidays).toBe(
      "gazetted",
    );
  });
});

describe("the table of long weekends abroad", () => {
  /** Lists the holidays of 2027 on a Monday or Friday. */
  const edges = (region: "us" | "gb-eng") =>
    publicHolidays(region, 2027)
      .filter(({ day }) => [1, 5].includes(weekdayOf(day)))
      .map(({ day }) => toIsoDate(day).slice(5))
      .join(" ");

  it("has every weekend of the two countries", () => {
    // 31 December already belongs to the new year's weekend.
    expect(edges("us")).toBe(
      "01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 12-24 12-31",
    );
    expect(edges("gb-eng")).toBe("01-01 03-26 03-29 05-03 05-31 08-30 12-27");
  });
});

describe("weeksOf", () => {
  it("puts the days below their weekday", () => {
    // 1 February 2027 is a Monday and the month has 28 days.
    expect(weeksOf("2027-02", 1)).toHaveLength(4);
    expect(weeksOf("2027-02", 0)).toHaveLength(5);
    expect(weeksOf("2027-08", 1)[0]).toEqual([
      ...Array<undefined>(6).fill(undefined),
      1,
    ]);
  });
});

describe("holidays", () => {
  it("has the days of the official list", () => {
    expect(GAZETTED).toHaveLength(17);
    // Pongal and Guru Gobind Singh Jayanti are one entry of the 32.
    expect(RESTRICTED).toHaveLength(33);
    for (const { month, date } of [...GAZETTED, ...RESTRICTED])
      expect(
        parseDay(
          `2027-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`,
        ),
      ).toBeDefined();
    // The weekdays that the list prints next to the dates.
    expect(
      ["Republic Day", "Id-ul-Fitr", "Holi", "Good Friday", "Ram Navami"].map(
        weekdayIn2027,
      ),
    ).toEqual([2, 3, 2, 5, 4]);
    expect(
      ["Janmashtami", "Dussehra", "Diwali", "Guru Nanak Jayanti"].map(
        weekdayIn2027,
      ),
    ).toEqual([3, 6, 5, 0]);
  });
  it("shows festivals only for the year they are known for", () => {
    expect(holidaysIn(2028, "all").map(({ name }) => name)).toEqual([
      "Republic Day",
      "Independence Day",
      "Gandhi Jayanti",
    ]);
    expect(holidaysIn(2027, "all")).toHaveLength(50);
    expect(holidaysIn(2027, "none")).toEqual([]);
    expect(checkCalendar({ ...example, start: "2027-04" })[0].text).toContain(
      "2028 shows the three national days",
    );
    expect(checkCalendar(example)).toEqual([]);
  });
});

describe("drawCalendar", () => {
  it("draws every month as a sheet with holidays and own dates", () => {
    const { sheets, names } = drawCalendar(example, roughMeasure);
    expect(names).toHaveLength(12);
    expect(names[1]).toBe("February 2027");
    expect(sheets[1].svg).toContain("Asha's");
    expect(sheets[2].svg).toContain("Holi");
    expect(sheets[0]).toMatchObject({ width: 297, height: 210 });
    for (const { svg } of sheets) expect(() => parseXml(svg)).not.toThrow();
  });
  it("draws all layouts, papers and options", () => {
    for (const layout of ["month", "year"] as const)
      for (const paper of ["a5", "a3"] as const)
        for (const isWide of [true, false]) {
          const { sheets } = drawCalendar(
            {
              ...example,
              layout,
              paper,
              isWide,
              hasWeeks: true,
              hasNotes: true,
              holidays: "all",
              months: 2,
              start: "2027-07",
              weekStart: 0,
              title: "A & B <Traders>",
            },
            roughMeasure,
          );
          expect(sheets).toHaveLength(layout === "year" ? 1 : 2);
          expect(sheets[0].svg).toContain("A &amp; B");
          expect(sheets[0].svg).not.toMatch(/NaN|undefined|Infinity/);
        }
  });
  it("lists every holiday below the year", () => {
    for (const isWide of [true, false]) {
      const [{ svg }] = drawCalendar(
        { ...example, layout: "year", holidays: "all", isWide },
        roughMeasure,
      ).sheets;
      expect(svg).toContain("24 Dec");
      expect(svg).not.toMatch(/and \d+ more/);
    }
  });
  it("numbers the weeks by the international standard", () => {
    for (const weekStart of [0, 1] as const) {
      const { sheets } = drawCalendar(
        { ...example, hasWeeks: true, months: 1, weekStart },
        roughMeasure,
      );
      const numbers = [
        ...sheets[0].svg.matchAll(/font-size="3.2"[^>]*>(\d+)</g),
      ].map(([, number]) => Number(number));
      // The row with 1 to 3 January 2027 is week 53 of 2026 if weeks start on Monday.
      expect(numbers).toEqual(
        weekStart ? [53, 1, 2, 3, 4] : [53, 1, 2, 3, 4, 5],
      );
    }
  });
});

describe("restoreCalendar", () => {
  it("gives back what was saved and drops wrong values", () => {
    expect(restoreCalendar(JSON.parse(JSON.stringify(example)))).toEqual(
      example,
    );
    expect(restoreCalendar({ start: "2027-13", events: "" })).toBeUndefined();
    expect(restoreCalendar(null)).toBeUndefined();
    expect(
      restoreCalendar({
        ...example,
        months: 999,
        color: 'red" onload="x',
        paper: "constructor",
      }),
    ).toMatchObject({ months: 12, color: "#c2410c", paper: "a4" });
    expect(MOST_MONTHS).toBe(24);
  });
});

describe("examples on the page", () => {
  it("counts holidays at weekends", () => {
    const atWeekend = GAZETTED.filter(({ month, date }) =>
      [0, 6].includes(
        weekdayOf(Date.UTC(HOLIDAY_YEAR, month - 1, date) / 864e5),
      ),
    );
    expect(atWeekend).toHaveLength(6);
  });
  it("has the long weekends right", () => {
    const edges = GAZETTED.map(({ name }) => name).filter((name) =>
      [1, 5].includes(weekdayIn2027(name)),
    );
    expect(edges).toEqual([
      "Good Friday",
      "Mahavir Jayanti",
      "Id-ul-Zuha (Bakrid)",
      "Diwali",
    ]);
  });
  it("has the bridge days right", () => {
    // Leave days are working days between a holiday and a weekend.
    for (const [iso, weekday] of [
      ["2027-01-25", 1],
      ["2027-03-22", 1],
      ["2027-04-16", 5],
      ["2027-05-21", 5],
    ] as const) {
      const day = parseDay(iso) ?? 0;
      expect(weekdayOf(day)).toBe(weekday);
      expect(
        GAZETTED.some(({ month, date }) =>
          [day - 1, day + 1]
            .map(toIsoDate)
            .includes(
              `2027-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`,
            ),
        ),
      ).toBe(true);
    }
    expect(
      GAZETTED.map(({ name }) => name).filter((name) =>
        [2, 4].includes(weekdayIn2027(name)),
      ),
    ).toEqual(["Republic Day", "Holi", "Ram Navami", "Buddha Purnima"]);
  });
});
