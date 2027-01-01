import { describe, expect, it } from "vitest";

import { toIsoDate } from "@/lib/dates";

import { roughMeasure } from "../_kit/draw";
import {
  arrange,
  drawPlan,
  examplePlan,
  newTask,
  planRows,
  readAfter,
  readHolidays,
  readTasks,
  restorePlan,
  scaleFor,
  schedulePlan,
  type Plan,
  type Task,
} from "./logic";

// Monday, 4 January 2027.
const plan = (tasks: Partial<Task>[], patch: Partial<Plan> = {}): Plan => ({
  ...examplePlan(20_822),
  start: "2027-01-04",
  tasks: tasks.map((task, index) =>
    newTask(String(index + 1), { name: `T${index + 1}`, ...task }),
  ),
  ...patch,
});
/** Shortens a schedule to its dates. */
const dates = (value: Plan) =>
  schedulePlan(value).bars.map(({ from, to }) => [
    toIsoDate(from),
    toIsoDate(to),
  ]);

describe("schedulePlan", () => {
  it("skips weekends and days off", () => {
    expect(dates(plan([{ days: 5 }, { days: 2, after: "1" }]))).toEqual([
      ["2027-01-04", "2027-01-08"],
      ["2027-01-11", "2027-01-12"],
    ]);
    expect(
      dates(
        plan([{ days: 5 }, { days: 1, after: "1" }], {
          holidays: "06/01/2027, 12 Jan 2027",
        }),
      ),
    ).toEqual([
      ["2027-01-04", "2027-01-11"],
      ["2027-01-13", "2027-01-13"],
    ]);
  });

  it("waits for the last of several tasks and understands gaps", () => {
    expect(
      dates(
        plan([
          { days: 1 },
          { days: 3 },
          { days: 1, after: "1, 2" },
          { days: 1, after: "2+2" },
          { days: 1, after: "2-1" },
        ]),
      ).slice(2),
    ).toEqual([
      ["2027-01-07", "2027-01-07"],
      ["2027-01-11", "2027-01-11"],
      ["2027-01-06", "2027-01-06"],
    ]);
  });

  it("uses a start date as the earliest day", () => {
    expect(
      dates(
        plan([
          { days: 5 },
          { days: 1, after: "1", start: "2027-01-05" },
          { days: 1, start: "2027-01-16" },
          { days: 1, start: "2026-12-30" },
        ]),
      ).slice(1),
    ).toEqual([
      ["2027-01-11", "2027-01-11"],
      ["2027-01-18", "2027-01-18"],
      ["2026-12-30", "2026-12-30"],
    ]);
  });

  it("puts a milestone on the day the work ends and lets work go on the day after", () => {
    expect(
      dates(
        plan([{ days: 2 }, { days: 0, after: "1" }, { days: 1, after: "2" }]),
      ),
    ).toEqual([
      ["2027-01-04", "2027-01-05"],
      ["2027-01-05", "2027-01-05"],
      ["2027-01-06", "2027-01-06"],
    ]);
  });

  it("keeps a milestone off the days before its own date", () => {
    /** Gives the day of a milestone that waits for row 1 and has an earliest date. */
    const day = (start: string) =>
      dates(plan([{ days: 3 }, { days: 0, after: "1", start }]))[1][0];
    expect(day("2027-01-20")).toBe("2027-01-20");
    expect(day("2027-01-07")).toBe("2027-01-07");
    expect(day("2027-01-05")).toBe("2027-01-06");
  });

  it("finds the tasks that decide the end", () => {
    const { bars } = schedulePlan(
      plan([{ days: 5 }, { days: 2 }, { days: 1, after: "1, 2" }]),
    );
    expect(bars.map(({ slack }) => slack)).toEqual([0, 3, 0]);
  });

  it("spans headings over their tasks", () => {
    const { bars } = schedulePlan(
      plan([
        { isHeading: true },
        { days: 2, done: 100 },
        { days: 2, after: "2" },
        { isHeading: true },
        { days: 1, after: "3" },
      ]),
    );
    expect([
      toIsoDate(bars[0].from),
      toIsoDate(bars[0].to),
      bars[0].done,
    ]).toEqual(["2027-01-04", "2027-01-07", 50]);
    expect(toIsoDate(bars[3].from)).toBe("2027-01-08");
  });

  it("explains what is wrong", () => {
    const errors = (tasks: Partial<Task>[], patch?: Partial<Plan>) =>
      schedulePlan(plan(tasks, patch)).errors;
    expect(errors([{ after: "2" }, { after: "1" }])[0]).toMatch(
      /^Rows 1, 2 wait/,
    );
    expect(errors([{ after: "9" }])).toEqual(["Row 1: there is no row 9."]);
    expect(errors([{ after: "1" }])).toEqual([
      "Row 1: a task can't wait for itself.",
    ]);
    expect(errors([{ isHeading: true }, { after: "1" }])[0]).toContain(
      "heading",
    );
    expect(errors([{ after: "after lunch" }])[0]).toContain("as numbers");
    expect(errors([{}], { start: "" })[0]).toContain("first day");
    expect(errors([{}], { workdays: Array(7).fill(false) })[0]).toContain(
      "working day",
    );
    expect(errors([{ start: "2207-01-01" }])[0]).toContain("Check the year");
    expect(
      errors(
        Array.from({ length: 9 }, (_, i) => ({
          days: 999,
          after: i ? String(i) : "",
        })),
      )[0],
    ).toContain("ten years");
  });
});

describe("arrange", () => {
  const tasks = plan([{}, {}, { after: "1, 2+3" }]).tasks;

  it("keeps links on the same tasks when rows move", () => {
    const moved = arrange(tasks, [tasks[1], tasks[0], tasks[2]]);
    expect(moved[2].after).toBe("2, 1+3");
  });

  it("drops links to a task that is gone", () => {
    expect(arrange(tasks, [tasks[1], tasks[2]])[1].after).toBe("1+3");
    expect(arrange(tasks, [tasks[2]])[0].after).toBe("");
  });

  it("makes room for a new row", () => {
    expect(arrange(tasks, [newTask("9"), ...tasks])[3].after).toBe("2, 3+3");
  });
});

describe("reading", () => {
  it("reads links and days off", () => {
    expect(readAfter(" 2, 3 + 1;4-2 ")).toEqual([
      { row: 2, lag: 0 },
      { row: 3, lag: 1 },
      { row: 4, lag: -2 },
    ]);
    expect(readAfter("x")).toBeUndefined();
    expect(readHolidays("26/01/2027\nDiwali").unknown).toEqual(["Diwali"]);
  });

  it("reads a pasted table with or without headings", () => {
    expect(readTasks("Owner\tTask\tDuration\nAsha\tPack\t2.5 days")).toEqual([
      expect.objectContaining({ name: "Pack", days: 3, owner: "Asha" }),
    ]);
    expect(readTasks("Pack\t2\t\t05/01/2027\nMove\t0\t1")).toEqual([
      expect.objectContaining({ name: "Pack", days: 2, start: "2027-01-05" }),
      expect.objectContaining({ name: "Move", days: 0, after: "1" }),
    ]);
    expect(readTasks("Pack\nMove").map(({ name }) => name)).toEqual([
      "Pack",
      "Move",
    ]);
  });
});

describe("drawPlan", () => {
  it.each(["days", "weeks", "months"] as const)("draws %s", (scale) => {
    const value = { ...examplePlan(20_815), scale };
    const { svg, width } = drawPlan(value, schedulePlan(value), roughMeasure);
    expect(svg).not.toMatch(/NaN|undefined/);
    expect(width).toBeGreaterThan(500);
    expect(svg).toContain("Office move");
  });

  it("picks a scale by length", () => {
    expect([20, 100, 400].map((days) => scaleFor("auto", days))).toEqual([
      "days",
      "weeks",
      "months",
    ]);
  });
});

describe("saved plans", () => {
  it("opens its own work unchanged and refuses anything else", () => {
    const value = examplePlan(20_815);
    expect(restorePlan(JSON.parse(JSON.stringify(value)))).toEqual(value);
    expect(restorePlan({ members: [] })).toBeUndefined();
  });

  it("exports dates and slack", () => {
    const rows = planRows(schedulePlan(plan([{ days: 2, owner: "Asha" }])));
    expect(rows[1]).toEqual([
      "1",
      "T1",
      "2",
      "",
      "2027-01-04",
      "2027-01-05",
      "Asha",
      "0",
      "0",
    ]);
  });
});

describe("examples on the page", () => {
  const move = { ...examplePlan(20_822), start: "2027-01-04" };

  it("moves the office on 18 January", () => {
    const { bars } = schedulePlan(move);
    expect(
      [2, 3, 4, 6, 7, 8].map((row) => [
        toIsoDate(bars[row - 1].from).slice(5),
        toIsoDate(bars[row - 1].to).slice(5),
      ]),
    ).toEqual([
      ["01-04", "01-05"],
      ["01-04", "01-07"],
      ["01-06", "01-12"],
      ["01-13", "01-15"],
      ["01-08", "01-12"],
      ["01-18", "01-18"],
    ]);
    expect(bars[6].slack).toBe(3);
    expect(bars[3].slack).toBe(0);
  });

  it("ends five days from a Thursday on the next Wednesday", () => {
    expect(dates(plan([{ days: 5, start: "2027-01-07" }]))[0][1]).toBe(
      "2027-01-13",
    );
  });
});
