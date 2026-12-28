import { describe, expect, it } from "vitest";

import { roughMeasure } from "../_kit/draw";
import {
  cellOf,
  checkRota,
  clearShifts,
  drawRota,
  exampleRota,
  fillRota,
  LEAVE,
  messageFor,
  minutesOf,
  nextRota,
  paidMinutes,
  removePerson,
  removeShift,
  repeatWeek,
  restoreRota,
  rotaRows,
  setCell,
  weekLoad,
  type Rota,
} from "./logic";

const TODAY = 20_815;
const day = {
  id: "1",
  name: "Day",
  start: "09:00",
  finish: "17:30",
  rest: 30,
  need: 1,
  color: 0,
};
const night = {
  id: "2",
  name: "Night",
  start: "22:00",
  finish: "06:00",
  rest: 0,
  need: 0,
  color: 1,
};
const base: Rota = {
  title: "Test",
  start: "2026-12-28",
  weeks: 1,
  shifts: [day, night],
  people: ["1", "2", "3"].map((id) => ({
    id,
    name: `P${id}`,
    role: "",
    most: 0,
  })),
  cells: {},
  weekHours: 48,
  gapHours: 11,
  rowDays: 6,
};

/** Gives the first person a row of cells. */
const withRow = (...row: string[]): Rota => ({
  ...base,
  shifts: [{ ...day, need: 0 }, night],
  cells: { "1": row },
});

describe("paidMinutes", () => {
  it("takes off the break and runs past midnight", () => {
    expect(paidMinutes(day)).toBe(480);
    expect(paidMinutes(night)).toBe(480);
    expect(
      paidMinutes({ ...day, start: "08:00", finish: "08:00", rest: 0 }),
    ).toBe(1440);
    expect(paidMinutes({ ...day, start: "" })).toBe(0);
  });
});

describe("checkRota", () => {
  it("is quiet about an ordinary week", () => {
    expect(checkRota(withRow("1", "1", "1", "1", "1"))).toEqual([]);
  });

  it("finds too little rest after a night shift", () => {
    const [problem] = checkRota(withRow("2", "1"));
    expect(problem.text).toBe(
      "P1 has only 3 h between the shifts on Mon 28 Dec and Tue 29 Dec.",
    );
    expect(problem.cells).toEqual(["1:0", "1:1"]);
  });

  it("finds overlapping shifts", () => {
    const early = { ...day, start: "05:00" };
    const rota = {
      ...withRow("2", "1"),
      shifts: [early, night].map((s) => ({ ...s, need: 0 })),
    };
    expect(checkRota(rota)[0].text).toContain("overlap");
  });

  it("finds seven days in a row and too many hours", () => {
    const texts = checkRota(withRow(..."1111111")).map(({ text }) => text);
    expect(texts).toEqual([
      "P1 has 56 h, more than 48 h.",
      "P1 works 7 days in a row, from Mon 28 Dec to Sun 3 Jan.",
    ]);
  });

  it("counts days in a row across weeks", () => {
    const rota = {
      ...withRow("", "", "", "1", "1", "1", "1", "1", "1", "1"),
      weeks: 2,
    };
    expect(checkRota(rota).map(({ text }) => text)).toEqual([
      "P1 works 7 days in a row, from Thu 31 Dec to Wed 6 Jan.",
    ]);
  });

  it("says which days are short of people", () => {
    expect(checkRota(base)[0].text).toMatch(
      /^Day is short of people on Mon 28 Dec \(0 of 1\).* and 3 more days\.$/,
    );
  });
});

describe("fillRota", () => {
  it("covers every day, shares the work and keeps what is there", () => {
    const start = setCell(base, "2", 0, LEAVE);
    const rota = fillRota(start);
    expect(checkRota(rota)).toEqual([]);
    expect(cellOf(rota, "2", 0)).toBe(LEAVE);
    const hours = rota.people.map(({ id }) => minutesOf(rota, id) / 480);
    expect(Math.max(...hours) - Math.min(...hours)).toBeLessThanOrEqual(1);
  });

  it("leaves a gap open when nobody may work", () => {
    const rota = fillRota({ ...base, people: base.people.slice(0, 1) });
    expect(minutesOf(rota, "1")).toBe(6 * 480);
    expect(checkRota(rota)).toHaveLength(1);
  });

  it("keeps the rest between shifts over five weeks around the clock", () => {
    const rota = fillRota({
      ...base,
      weeks: 5,
      shifts: [
        { ...day, start: "06:00", finish: "14:00", rest: 0 },
        { ...night, need: 1 },
        { ...day, id: "3", start: "14:00", finish: "22:00", rest: 0 },
      ],
      people: ["1", "2", "3", "4", "5"].map((id) => ({
        id,
        name: `P${id}`,
        role: "",
        most: 0,
      })),
    });
    expect(checkRota(rota)).toEqual([]);
  });

  it("compares the hours needed with those possible", () => {
    expect(weekLoad({ ...base, people: base.people.slice(0, 1) })).toEqual({
      needed: 7 * 480,
      possible: 6 * 480,
    });
  });

  it("respects a person's own limit", () => {
    const rota = exampleRota(TODAY);
    expect(minutesOf(rota, "5")).toBeLessThanOrEqual(24 * 60);
    expect(cellOf(rota, "3", 2)).toBe(LEAVE);
    expect(checkRota(rota)).toEqual([]);
  });
});

describe("changing a rota", () => {
  it("empties, repeats and moves on", () => {
    const rota = { ...withRow("1", LEAVE, "2"), weeks: 2 };
    expect(clearShifts(rota).cells["1"].slice(0, 3)).toEqual(["", LEAVE, ""]);
    expect(repeatWeek(rota).cells["1"].slice(7, 10)).toEqual(["1", "", "2"]);
    const next = nextRota(rota);
    expect(next.start).toBe("2027-01-11");
    expect(next.cells["1"].slice(0, 3)).toEqual(["1", "", "2"]);
  });

  it("removes a shift or a person completely", () => {
    const rota = withRow("1", "2");
    expect(removeShift(rota, "2").cells["1"]).toEqual(["1", ""]);
    expect(removePerson(rota, "1").cells).toEqual({});
  });
});

describe("messageFor and rotaRows", () => {
  it("writes every day with times", () => {
    const text = messageFor(withRow("1", LEAVE), "1");
    expect(text).toContain(
      "Mon 28 Dec: Day 09:00–17:30\nTue 29 Dec: Leave\nWed 30 Dec: Off",
    );
    expect(text).toContain("Total: 8 h");
    expect(rotaRows(withRow("1"))[1].at(-1)).toBe("8");
  });
});

describe("restoreRota", () => {
  it("opens its own work unchanged and refuses anything else", () => {
    const rota = exampleRota(TODAY);
    expect(restoreRota(JSON.parse(JSON.stringify(rota)))).toEqual(rota);
    expect(restoreRota({ tasks: [] })).toBeUndefined();
    expect(restoreRota("x")).toBeUndefined();
  });

  it("drops what is damaged", () => {
    const rota = restoreRota({
      shifts: [{ id: "1", start: "25:00" }, { id: "1" }, 7],
      people: [{ id: "1", name: 5 }],
      cells: { "1": ["1", "9", 4] },
      weeks: 99,
    });
    expect(rota?.shifts).toHaveLength(1);
    expect(rota?.shifts[0].start).toBe("");
    expect(rota?.weeks).toBe(1);
    expect(rota?.cells["1"].slice(0, 3)).toEqual(["1", "", ""]);
  });
});

describe("drawRota", () => {
  it("writes names safely", () => {
    const rota = {
      ...base,
      title: "<b>",
      people: [{ ...base.people[0], name: "A & B" }],
    };
    const { svg } = drawRota(rota, roughMeasure);
    expect(svg).toContain("&lt;b&gt;");
    expect(svg).toContain("A &amp; B");
    expect(svg).not.toMatch(/NaN|undefined/);
  });
});

describe("examples on the page", () => {
  it.each([
    [2, 3, 3],
    [3, 4, 5],
    [4, 5, 6],
    [6, 7, 9],
    [10, 12, 14],
  ])("covers %i people a day", (need, six, five) => {
    expect([Math.ceil((need * 7) / 6), Math.ceil((need * 7) / 5)]).toEqual([
      six,
      five,
    ]);
    const people = Array.from({ length: six }, (_, index) => ({
      id: String(index + 1),
      name: "",
      role: "",
      most: 0,
    }));
    const rota = fillRota({ ...base, shifts: [{ ...day, need }], people });
    expect(checkRota(rota)).toEqual([]);
  });
});
