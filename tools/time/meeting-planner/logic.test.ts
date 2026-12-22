import { describe, expect, it } from "vitest";

import { clockText } from "../_kit/zones";
import { bestSlot, fitOf, planDay, type Slot } from "./logic";

const HOURS = { start: 540, end: 1080, length: 60 };
const THREE = ["Asia/Kolkata", "Europe/London", "America/New_York"];
/** Writes the local start times of a slot. */
const times = (slot?: Slot) =>
  slot?.cells.map(({ minutes }) => clockText(minutes, "12"));

describe("planDay", () => {
  const slots = planDay("2027-01-13", THREE, HOURS);

  // The table in the article.
  it.each([
    [16, ["4:00 pm", "10:30 am", "5:30 am"], ["work", "work", "rest"]],
    [18, ["6:00 pm", "12:30 pm", "7:30 am"], ["edge", "work", "edge"]],
    [20, ["8:00 pm", "2:30 pm", "9:30 am"], ["edge", "work", "work"]],
    [22, ["10:00 pm", "4:30 pm", "11:30 am"], ["rest", "work", "work"]],
  ])("lays out %d:00 in India", (hour, local, fits) => {
    expect(times(slots[hour])).toEqual(local);
    expect(slots[hour].cells.map(({ fit }) => fit)).toEqual(fits);
  });

  it("suggests the times in the article", () => {
    expect(times(bestSlot(slots))).toEqual(["8:00 pm", "2:30 pm", "9:30 am"]);
    expect(
      times(bestSlot(planDay("2027-01-13", THREE.slice(0, 2), HOURS))),
    ).toEqual(["4:00 pm", "10:30 am"]);
  });

  it("copes with days of 23 and 25 hours", () => {
    expect(planDay("2027-03-14", ["America/New_York"], HOURS)).toHaveLength(23);
    expect(planDay("2027-11-07", ["America/New_York"], HOURS)).toHaveLength(24);
    expect(bestSlot([])).toBeUndefined();
  });
});

describe("fitOf", () => {
  const wednesday = Date.UTC(2027, 0, 13) / 86_400_000;

  it("wants the whole meeting inside the working day", () => {
    expect(fitOf({ day: wednesday, minutes: 1020 }, HOURS)).toBe("work");
    expect(fitOf({ day: wednesday, minutes: 1050 }, HOURS)).toBe("edge");
    expect(fitOf({ day: wednesday, minutes: 419 }, HOURS)).toBe("rest");
    expect(fitOf({ day: wednesday + 3, minutes: 600 }, HOURS)).toBe("rest");
  });
});
