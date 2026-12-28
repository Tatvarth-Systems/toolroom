import { describe, expect, it } from "vitest";

import { parseXml } from "@/tools/files/_kit/xml";

import { roughMeasure } from "../_kit/draw";
import {
  addPeriod,
  buildPeriods,
  cellKey,
  checkTimetable,
  countLessons,
  drawTimetable,
  exampleTimetable,
  fillTimetable,
  removeSubject,
  replacePeriods,
  restoreTimetable,
} from "./logic";

const example = exampleTimetable();

describe("buildPeriods", () => {
  it("adds lessons and breaks one after the other", () => {
    const periods = buildPeriods({
      start: "09:15",
      count: 3,
      length: 45,
      breaks: [
        { after: 2, length: 15, name: "Tea" },
        { after: 3, length: 15, name: "Never" },
      ],
    });
    expect(
      periods.map(({ name, start, end }) => `${name} ${start} ${end}`),
    ).toEqual([
      "1 09:15 10:00",
      "2 10:00 10:45",
      "Tea 10:45 11:00",
      "3 11:00 11:45",
    ]);
  });
});

describe("fillTimetable", () => {
  it("gives every subject its lessons and keeps what was placed", () => {
    const counts = countLessons(example);
    for (const { id, need } of example.subjects)
      expect(counts.get(id)).toBe(need);
    const fixed = fillTimetable({
      ...example,
      cells: { [cellKey(2, "1")]: "6" },
    });
    expect(fixed.cells[cellKey(2, "1")]).toBe("6");
  });
  it("spreads a subject over the days", () => {
    for (const { id, need } of example.subjects)
      for (const day of example.days) {
        const today = example.periods.filter(
          (period) => example.cells[cellKey(day, period.id)] === id,
        ).length;
        expect(today).toBeLessThanOrEqual(
          Math.ceil(need / example.days.length) + 1,
        );
      }
  });
  it("leaves lessons free when no subject needs them", () => {
    const table = fillTimetable({
      ...example,
      subjects: example.subjects.slice(0, 1),
      cells: {},
    });
    expect(Object.keys(table.cells)).toHaveLength(6);
  });
});

describe("changes", () => {
  it("removes a subject along with its lessons", () => {
    const table = removeSubject(example, "1");
    expect(Object.values(table.cells)).not.toContain("1");
    expect(table.subjects).toHaveLength(7);
  });
  it("keeps lessons in their place when the times change", () => {
    const table = replacePeriods(
      example,
      buildPeriods({ start: "10:00", count: 4, length: 30, breaks: [] }),
    );
    // The fourth lesson had the id 5, behind the break.
    expect(table.cells[cellKey(1, "4")]).toBe(example.cells[cellKey(1, "5")]);
    expect(Object.keys(table.cells)).toHaveLength(24);
  });
  it("adds a lesson after the last one", () => {
    const { periods } = addPeriod(example, false);
    expect(periods.at(-1)).toMatchObject({
      name: "7",
      start: "12:20",
      end: "13:00",
    });
  });
});

describe("checkTimetable", () => {
  it("finds nothing wrong in the example", () => {
    expect(checkTimetable(example)).toEqual([
      {
        level: "good",
        text: "Every lesson is filled and the times fit together.",
      },
    ]);
  });
  it("finds times and numbers that don't fit", () => {
    const texts = checkTimetable({
      ...example,
      periods: example.periods.map((period, index) =>
        index === 1 ? { ...period, start: "08:30", end: "08:10" } : period,
      ),
      subjects: example.subjects.map((subject) => ({ ...subject, need: 9 })),
    }).map(({ text }) => text);
    expect(texts).toContain("Lesson 2 ends before it starts.");
    expect(texts).toContain(
      "Lesson 2 starts at 08:30, before the one above it is over.",
    );
    expect(texts).toContain("English: 6 of 9 lessons are placed.");
    expect(texts.at(-1)).toContain("need 72 lessons");
  });
});

describe("drawTimetable", () => {
  it("draws names safely, also on small paper and without days", () => {
    for (const table of [
      { ...example, title: "A & <b>", paper: "a5" as const },
      { ...example, title: "A & <b>", periods: [] },
    ]) {
      const { svg } = drawTimetable(table, roughMeasure);
      expect(svg).toContain("A &amp; &lt;b&gt;");
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      expect(() => parseXml(svg)).not.toThrow();
    }
  });
});

describe("restoreTimetable", () => {
  it("gives back what was saved and drops wrong values", () => {
    expect(restoreTimetable(JSON.parse(JSON.stringify(example)))).toEqual(
      example,
    );
    expect(restoreTimetable({ periods: [] })).toBeUndefined();
    const odd = restoreTimetable({
      ...example,
      days: [],
      cells: { "1-1": "99", "1-2": "2", __proto__: "x" },
    });
    expect(odd?.cells).toEqual({ "1-2": "2" });
    expect(odd?.days).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("examples on the page", () => {
  it("has the end of the day and the lessons right", () => {
    expect(example.periods.at(-1)?.end).toBe("12:20");
    expect(example.subjects.map(({ name, need }) => [name, need])).toEqual([
      ["English", 6],
      ["Hindi", 5],
      ["Maths", 7],
      ["Science", 6],
      ["Social Science", 5],
      ["Computer", 3],
      ["Sports", 2],
      ["Art", 2],
    ]);
    expect(example.subjects.reduce((sum, { need }) => sum + need, 0)).toBe(36);
  });
});
