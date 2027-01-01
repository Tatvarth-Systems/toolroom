import { describe, expect, it } from "vitest";

import {
  HOUR,
  intervalOf,
  isTimed,
  meanKinetic,
  outsideRange,
  readLog,
  readTemperature,
  STORAGE,
  worstWindow,
} from "./logic";

const ENERGY = 83.144;

/** Repeats a temperature. */
const days = (count: number, celsius: number): number[] =>
  Array.from({ length: count }, () => celsius);

describe("mean kinetic temperature", () => {
  it("matches published examples", () => {
    // controlant.com/insights/mean-kinetic-temperature, table of worked examples.
    const examples: [number[], number][] = [
      [[...days(29, 25), 40], 26.11],
      [[...days(29, 20), 40], 22.01],
      [[...days(29, 22), 40], 23.6],
      [[...days(20, 5), ...days(4, 15)], 7.7],
      [[...days(20, 5), ...days(4, 25)], 12.88],
    ];
    for (const [readings, expected] of examples)
      expect(meanKinetic(readings, ENERGY)).toBeCloseTo(expected, 2);
  });

  it("returns a steady temperature unchanged, also in a deep freezer", () => {
    expect(meanKinetic(days(5, -80), 250)).toBeCloseTo(-80);
    expect(meanKinetic([], ENERGY)).toBeUndefined();
  });
});

describe("reading a log", () => {
  it("reads temperatures as loggers write them", () => {
    expect(
      ["5.3", "5,3", "-18.0 °C", "−2", "41F", "", "n/a", "12:30", "5.3.2"].map(
        readTemperature,
      ),
    ).toEqual([
      5.3,
      5.3,
      -18,
      -2,
      41,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("finds the temperature below the details of the logger", () => {
    const log = readLog(
      "Serial,12345\nInterval,15\nNo.,Time,Temp (°C),RH (%)\n1,2026-05-01 10:00,4.5,40.1\n2,2026-05-01 10:15,4.7,41.2\n3,2026-05-01 10:30,error,41\n4,2026-05-01 10:45,5.1,41.5",
      "c",
    );
    expect(log.readings.map(({ celsius }) => celsius)).toEqual([4.5, 4.7, 5.1]);
    expect(log.skipped).toBe(1);
    expect(log.columns.map(({ name }) => name)).toEqual([
      "No.",
      "Temp (°C)",
      "RH (%)",
    ]);
    expect(isTimed(log.readings)).toBe(true);
    expect(intervalOf(log.readings)).toEqual({
      usual: 0.5 * HOUR,
      isUneven: false,
    });
  });

  it("doesn't take a figure from the top of the file for a reading", () => {
    const log = readLog(
      "Max temp,31.5\nInterval,15\nTime,Temp (°F)\n2026-05-01 10:00,41\n2026-05-01 10:15,50",
      "f",
    );
    expect(log.readings.map(({ celsius }) => celsius)).toEqual([5, 10]);
    expect(log.headingUnit).toBe("f");
  });

  it("reads date and time in two columns, and either order of day and month", () => {
    const log = readLog(
      "Date;Time;Temperature\n01/02/2026;08:00;5,3\n01/02/2026;20:00;5,4\n02/02/2026;08:00;5,6",
      "c",
    );
    expect(log.readings.map(({ celsius }) => celsius)).toEqual([5.3, 5.4, 5.6]);
    expect(log.readings[2].time! - log.readings[0].time!).toBe(24 * HOUR);
    const american = readLog(
      "Time,Temp\n01/30/2026 10:00,41\n01/31/2026 10:00,50\n02/01/2026 10:00,41",
      "f",
    );
    expect(american.readings.map(({ celsius }) => celsius)).toEqual([5, 10, 5]);
    expect(american.readings[2].time! - american.readings[0].time!).toBe(
      48 * HOUR,
    );
  });

  it("reads plain lists and points at possible decimal commas", () => {
    for (const text of ["5\n6.5\n7", "5, 6.5, 7", "5 6.5 7"])
      expect(readLog(text, "c").readings.map((r) => r.celsius)).toEqual([
        5, 6.5, 7,
      ]);
    expect(readLog("5,3\n5,4", "c").isAmbiguous).toBe(true);
    expect(readLog("", "c").readings).toEqual([]);
  });
});

describe("windows and excursions", () => {
  const log = [...days(48, 5), ...days(4, 15), ...days(48, 5)].map(
    (celsius, hour) => ({ celsius, time: hour * HOUR }),
  );

  it("finds the worst 24 hours", () => {
    const worst = worstWindow(log, 24, ENERGY)!;
    expect(worst.to - worst.from).toBe(24);
    expect(worst.value).toBeCloseTo(7.7, 2);
    const late = [...days(30, 5), 15].map((celsius, hour) => ({
      celsius,
      time: hour * HOUR,
    }));
    expect(worstWindow(late, 24, ENERGY)).toMatchObject({ from: 7, to: 31 });
  });

  it("uses the whole log when it is shorter than the window", () => {
    expect(worstWindow(log, 720, ENERGY)).toMatchObject({ from: 0, to: 100 });
  });

  it("counts readings outside the range", () => {
    expect(outsideRange([...log, { celsius: 1 }], 2, 8)).toEqual({
      below: 1,
      above: 4,
      longest: 4,
    });
  });
});

it("room temperature permits 15 to 30°C, a fridge nothing below 2°C", () => {
  const cool = [{ celsius: 18 }, { celsius: 26 }];
  const { allowed } = STORAGE.find(({ value }) => value === "room")!;
  expect(outsideRange(cool, allowed[0], allowed[1])).toMatchObject({
    below: 0,
    above: 0,
  });
  const fridge = STORAGE.find(({ value }) => value === "cold")!;
  expect(outsideRange([{ celsius: 1 }], fridge.allowed[0], 8).below).toBe(1);
});
