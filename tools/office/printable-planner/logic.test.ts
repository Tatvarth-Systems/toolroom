import { describe, expect, it } from "vitest";

import { parseDay, toIsoDate } from "@/lib/dates";
import { parseXml } from "@/tools/files/_kit/xml";

import { roughMeasure } from "../_kit/draw";
import {
  drawPlanner,
  examplePlanner,
  habitsOf,
  KINDS,
  pageStarts,
  restorePlanner,
} from "./logic";

const example = examplePlanner(parseDay("2026-12-30") ?? 0);
/** Lists the first days of the pages as dates. */
const startsOf = (patch: Partial<typeof example>) =>
  pageStarts({ ...example, ...patch }).map((day) =>
    day === undefined ? "" : toIsoDate(day),
  );

describe("pageStarts", () => {
  it("goes on by day, week or month", () => {
    expect(startsOf({ kind: "day", pages: 3 })).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(startsOf({ pages: 2 })).toEqual(["2026-12-28", "2027-01-04"]);
    expect(startsOf({ pages: 1, weekStart: 0 })).toEqual(["2026-12-27"]);
    expect(startsOf({ kind: "habits", start: "2027-01-31", pages: 3 })).toEqual(
      ["2027-01-01", "2027-02-01", "2027-03-01"],
    );
  });
  it("makes one page without dates", () => {
    expect(startsOf({ isDated: false })).toEqual([""]);
    expect(startsOf({ start: "" })).toEqual([""]);
    expect(startsOf({ kind: "tasks" })).toEqual([""]);
  });
});

describe("drawPlanner", () => {
  it("draws all kinds on all papers, with and without dates", () => {
    for (const { value: kind } of KINDS)
      for (const paper of ["a4", "a5", "a3", "letter"] as const)
        for (const isDated of [true, false]) {
          const { sheets, names } = drawPlanner(
            { ...example, kind, paper, isDated, title: "A & B" },
            roughMeasure,
          );
          expect(sheets).toHaveLength(names.length);
          expect(sheets[0].svg).toContain("A &amp; B");
          expect(sheets[0].svg).not.toMatch(/NaN|undefined|Infinity/);
          expect(() => parseXml(sheets[0].svg)).not.toThrow();
        }
  });
  it("keeps all lines on the paper", () => {
    for (const { value: kind } of KINDS) {
      const [{ svg, width, height }] = drawPlanner(
        { ...example, kind, from: 0, to: 24 },
        roughMeasure,
      ).sheets;
      const ends = [...svg.matchAll(/L([\d.]+) ([\d.]+)"/g)];
      expect(ends.length).toBeGreaterThan(10);
      for (const [, x, y] of ends) {
        expect(Number(x)).toBeLessThanOrEqual(width - 9.9);
        expect(Number(y)).toBeLessThanOrEqual(height - 9.9);
      }
    }
  });
  it("has room for three important tasks, as the page says", () => {
    const [{ svg }] = drawPlanner(
      { ...example, kind: "day" },
      roughMeasure,
    ).sheets;
    const part = svg.slice(svg.indexOf("Most important"), svg.indexOf("To do"));
    expect(part.match(/stroke="#78716c"/g)).toHaveLength(3);
  });
  it("shows only the days that a month has", () => {
    const { sheets, names } = drawPlanner(
      { ...example, kind: "habits", start: "2027-02-10", pages: 1 },
      roughMeasure,
    );
    expect(names).toEqual(["February 2027"]);
    expect(sheets[0].svg).toContain(">28<");
    expect(sheets[0].svg).not.toContain(">29<");
  });
});

describe("restorePlanner", () => {
  it("gives back what was saved and drops wrong values", () => {
    expect(restorePlanner(JSON.parse(JSON.stringify(example)))).toEqual(
      example,
    );
    expect(restorePlanner([])).toBeUndefined();
    expect(
      restorePlanner({ ...example, from: 20, to: 5, kind: "x" }),
    ).toMatchObject({ from: 20, to: 21, kind: "week" });
  });
});

describe("habitsOf", () => {
  it("skips empty lines and has a limit", () => {
    expect(habitsOf({ habits: " Walk \n\nRead" })).toEqual(["Walk", "Read"]);
    expect(habitsOf({ habits: "a\n".repeat(50) })).toHaveLength(20);
  });
});
