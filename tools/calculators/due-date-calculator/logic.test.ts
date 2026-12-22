import { describe, expect, it } from "vitest";

import { formatDay, parseDay } from "@/lib/dates";

import {
  daysPregnant,
  daysToDue,
  dueDate,
  milestones,
  trimester,
  weeksText,
  type DueInput,
} from "./logic";

const date = parseDay("2027-01-01")!;

describe("dueDate", () => {
  it("matches the example in the article", () => {
    expect(formatDay(dueDate({ method: "period", date }))).toBe("8 Oct 2027");
  });

  it.each<[Partial<DueInput> & Pick<DueInput, "method">, number]>([
    [{ method: "period" }, 280],
    [{ method: "period", cycle: 32 }, 284],
    [{ method: "period", cycle: 25 }, 277],
    [{ method: "conception", cycle: 35 }, 266],
    [{ method: "ivf5" }, 261],
    [{ method: "ivf3" }, 263],
    [{ method: "scan", scanAge: 56 }, 224],
    [{ method: "due" }, 0],
  ])("counts the days for %o", (input, days) =>
    expect(daysToDue({ date, ...input })).toBe(days),
  );
});

describe("progress", () => {
  const due = dueDate({ method: "period", date });

  it("counts weeks from the last period", () => {
    expect(daysPregnant(due, date)).toBe(0);
    expect(weeksText(daysPregnant(due, date + 45))).toBe("6 weeks 3 days");
    expect([0, 1, 7, 8].map(weeksText)).toEqual([
      "0 weeks",
      "1 day",
      "1 week",
      "1 week 1 day",
    ]);
  });

  it("changes trimester at 14 and 28 weeks", () => {
    expect([97, 98, 195, 196].map(trimester)).toEqual([
      "First",
      "Second",
      "Second",
      "Third",
    ]);
  });

  it("lists milestones around the due date", () => {
    const list = milestones(due);
    expect(list[0].day).toBe(date);
    expect(list.find(({ week }) => week === 40)?.day).toBe(due);
    expect(list.at(-1)?.day).toBe(due + 14);
  });
});
