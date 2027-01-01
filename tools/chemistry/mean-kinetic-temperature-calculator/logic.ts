import { parseCsv } from "@/tools/data/_table/csv";
import { parseDateLoose, type DateOrder } from "@/tools/data/_table/dates";

const ZERO = 273.15;
/** Gas constant in kJ per mole and kelvin. */
const GAS = 0.0083144;
export const HOUR = 3_600_000;

export type Unit = "c" | "f";

/** A reading in °C, with its time in milliseconds when the log has one. */
export type Reading = { celsius: number; time?: number };

/** Returns the mean kinetic temperature in °C, for equally spaced readings and an activation energy in kJ/mol. */
export const meanKinetic = (
  celsius: readonly number[],
  energy: number,
): number | undefined => {
  if (!celsius.length) return undefined;
  const slope = energy / GAS;
  // Measured from the warmest reading, so that a high activation energy can't underflow.
  const top = celsius.reduce((most, value) => Math.max(most, value), -Infinity);
  const sum = celsius.reduce(
    (total, value) =>
      total + Math.exp(slope / (top + ZERO) - slope / (value + ZERO)),
    0,
  );
  return slope / (slope / (top + ZERO) - Math.log(sum / celsius.length)) - ZERO;
};

/** Reads a temperature cell such as 5.3, −18, "5,3" or "5.3 °C"; undefined when it isn't one. */
export const readTemperature = (cell: string): number | undefined => {
  const match =
    /^([+\-−–]?)\s*(\d+(?:[.,]\d+)?|[.,]\d+)\s*(?:°?\s*[CF])?$/i.exec(
      cell.trim(),
    );
  if (!match) return undefined;
  const size = Number(match[2].replace(",", "."));
  return match[1] && match[1] !== "+" ? -size : size;
};

const CLOCK = /^\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?m\.?)?$/i;
const NAMED = /temp|°\s*[cf]\b|celsius|fahrenheit|^\s*[cf]\s*$/i;

/** Turns the ISO text of a date into milliseconds. */
const toTime = (iso: string | null): number | undefined =>
  iso
    ? Date.parse(
        `${iso.replace(" ", "T")}${iso.includes(" ") ? "" : "T00:00"}Z`,
      )
    : undefined;

/** Returns whether a cell holds a date in either order of day and month. */
const isDate = (cell: string): boolean =>
  Boolean(parseDateLoose(cell, "dmy") ?? parseDateLoose(cell, "mdy"));

/** Reads the times of a column in one order of day and month. */
const readTimes = (
  cells: readonly string[],
  order: DateOrder,
): (number | undefined)[] =>
  cells.map((cell) => toTime(parseDateLoose(cell, order)));

/** Says how badly an order of day and month fits: times that can't be read or go back, then the length of the log. */
const misfit = (times: readonly (number | undefined)[]): [number, number] => {
  let wrong = 0;
  let last: number | undefined;
  let [first, end] = [Infinity, -Infinity];
  for (const time of times) {
    if (time === undefined || (last !== undefined && time < last)) wrong += 1;
    if (time === undefined) continue;
    last = time;
    first = Math.min(first, time);
    end = Math.max(end, time);
  }
  return [wrong, end - first];
};

/** Reads times as day first or month first, whichever gives a log that runs forward and is shorter. */
const bestTimes = (cells: readonly string[]): (number | undefined)[] => {
  const options = (["dmy", "mdy"] as const).map((order) => {
    const times = readTimes(cells, order);
    return { times, fit: misfit(times) };
  });
  const [day, month] = options;
  const isMonth =
    month.fit[0] < day.fit[0] ||
    (month.fit[0] === day.fit[0] && month.fit[1] < day.fit[1]);
  return isMonth ? month.times : day.times;
};

export type Log = {
  readings: Reading[];
  /** Columns that hold numbers, for the visitor to choose from. */
  columns: { index: number; name: string }[];
  /** The column that was read. */
  column: number;
  /** Rows below the first reading whose cell isn't a temperature. */
  skipped: number;
  /** The unit in the heading of the column, if it names one. */
  headingUnit?: Unit;
  /** True when a comma may have been a decimal comma that split each number in two. */
  isAmbiguous: boolean;
};

/** Reads the unit from a heading such as "Temp (°F)". */
const unitOf = (heading: string): Unit | undefined => {
  const match =
    /°\s*([cf])\b|\(\s*([cf])\s*\)|\b(c|f)(?:elsius|ahrenheit)\b/i.exec(
      heading,
    );
  const letter = match?.[1] ?? match?.[2] ?? match?.[3];
  return letter ? (letter.toLowerCase() as Unit) : undefined;
};

/** Reads the export of a data logger, or a plain list of temperatures. */
export const readLog = (text: string, unit: Unit, chosen?: number): Log => {
  const parsed = parseCsv(text).rows;
  // A single line of numbers is a list, not a table with one row.
  const rows =
    parsed.length === 1
      ? parsed[0].flatMap((cell) => cell.trim().split(/\s+/)).map((c) => [c])
      : parsed;
  const width = rows.reduce((most, row) => Math.max(most, row.length), 0);
  const filled = rows.map((row) => row.filter((cell) => cell.trim()).length);
  const fullest = filled.reduce((most, count) => Math.max(most, count), 0);
  const lower = Math.floor(rows.length / 2);
  const columns = Array.from({ length: width }, (_, index) => {
    // Loggers write a serial number, an interval and a maximum above the table, so readings start
    // below the column's heading and in rows that are as full as the others.
    const title = rows.findLastIndex(
      (row) =>
        NAMED.test(row[index] ?? "") &&
        readTemperature(row[index] ?? "") === undefined,
    );
    const first = rows.findIndex(
      (row, line) =>
        line > title &&
        filled[line] * 5 >= fullest * 3 &&
        readTemperature(row[index] ?? "") !== undefined,
    );
    const count = rows.filter(
      (row, line) =>
        line >= lower && readTemperature(row[index] ?? "") !== undefined,
    ).length;
    const heading = first > 0 ? (rows[first - 1][index] ?? "").trim() : "";
    return { index, first, count: first < 0 ? 0 : count, heading };
  }).filter(({ count }) => count > 0);
  const most = Math.max(0, ...columns.map(({ count }) => count));
  // A serial number at the top of a file must not pass for a column of readings.
  const full = columns.filter(({ count }) => count * 2 >= most);
  const picked =
    full.find(({ index }) => index === chosen) ??
    full.find(({ heading }) => NAMED.test(heading)) ??
    full.find(({ index }) =>
      rows.some((row) => /\d[.,]\d/.test(row[index] ?? "")),
    ) ??
    full[full.length > 1 ? 1 : 0];
  const names = full.map(({ index, heading }) => ({
    index,
    name: heading || `Column ${index + 1}`,
  }));
  if (!picked)
    return {
      readings: [],
      columns: names,
      column: 0,
      skipped: 0,
      isAmbiguous: false,
    };

  const body = rows.slice(picked.first);
  const dated = Array.from({ length: width }, (_, index) => index).find(
    (index) =>
      index !== picked.index &&
      body.filter((row) => isDate(row[index] ?? "")).length * 2 > body.length,
  );
  const clock =
    dated !== undefined &&
    body.every((row) => !/\d:\d/.test(row[dated] ?? "")) &&
    Array.from({ length: width }, (_, index) => index).find((index) =>
      body.slice(0, 5).every((row) => CLOCK.test((row[index] ?? "").trim())),
    );
  const times =
    dated === undefined
      ? []
      : bestTimes(
          body.map((row) =>
            typeof clock === "number"
              ? `${row[dated] ?? ""} ${(row[clock] ?? "").trim()}`
              : (row[dated] ?? ""),
          ),
        );
  const readings = body.flatMap((row, line) => {
    const value = readTemperature(row[picked.index] ?? "");
    if (value === undefined) return [];
    return [
      {
        celsius: unit === "f" ? ((value - 32) * 5) / 9 : value,
        time: times[line],
      },
    ];
  });
  return {
    readings,
    columns: names,
    column: picked.index,
    headingUnit: unitOf(picked.heading),
    skipped: body.length - readings.length,
    isAmbiguous:
      width === 2 &&
      picked.first === 0 &&
      rows.length > 1 &&
      rows.every(
        (row) => row.length === 2 && row.every((c) => /^\s*-?\d+\s*$/.test(c)),
      ),
  };
};

/** Returns whether every reading has a time and none goes back. */
export const isTimed = (readings: readonly Reading[]): boolean =>
  readings.length > 1 &&
  readings.every(
    ({ time }, index) =>
      time !== undefined &&
      (index === 0 || time >= (readings[index - 1].time ?? Infinity)),
  );

/** Returns the usual gap between readings in milliseconds, and whether any gap differs from it by more than half. */
export const intervalOf = (readings: readonly Reading[]) => {
  const gaps = readings
    .slice(1)
    .map(({ time }, index) => (time ?? 0) - (readings[index].time ?? 0));
  const usual =
    [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)] ?? 0;
  return {
    usual,
    isUneven: gaps.some((gap) => Math.abs(gap - usual) > usual / 2),
  };
};

/** Finds the stretch of a timed log, no longer than the window, with the highest mean kinetic temperature. */
export const worstWindow = (
  readings: readonly Reading[],
  hours: number,
  energy: number,
): { from: number; to: number; value: number } | undefined => {
  const slope = energy / GAS;
  const top = readings.reduce(
    (m, { celsius }) => Math.max(m, celsius),
    -Infinity,
  );
  const sums = [0];
  for (const { celsius } of readings)
    sums.push(
      sums[sums.length - 1] +
        Math.exp(slope / (top + ZERO) - slope / (celsius + ZERO)),
    );
  const end = readings[readings.length - 1]?.time ?? 0;
  let best: { from: number; to: number; mean: number } | undefined;
  let to = 0;
  for (let from = 0; from < readings.length; from += 1) {
    const start = readings[from].time ?? 0;
    // Only full windows count, or a single warm reading at the end would be a window of its own.
    if (from > 0 && start + hours * HOUR > end + intervalOfPair(readings, from))
      break;
    while (
      to < readings.length &&
      (readings[to].time ?? 0) < start + hours * HOUR
    )
      to += 1;
    const mean = (sums[to] - sums[from]) / (to - from);
    if (!best || mean > best.mean) best = { from, to, mean };
  }
  return (
    best && {
      from: best.from,
      to: best.to,
      value: slope / (slope / (top + ZERO) - Math.log(best.mean)) - ZERO,
    }
  );
};

/** Returns the gap before a reading, the time that the last reading of a window stands for. */
const intervalOfPair = (readings: readonly Reading[], index: number): number =>
  (readings[index].time ?? 0) - (readings[index - 1].time ?? 0);

/** Counts the readings outside a range, and the longest unbroken run of them above it. */
export const outsideRange = (
  readings: readonly Reading[],
  low: number,
  high: number,
) => {
  let [below, above, run, longest] = [0, 0, 0, 0];
  for (const { celsius } of readings) {
    if (celsius < low) below += 1;
    if (celsius > high) {
      above += 1;
      run += 1;
      longest = Math.max(longest, run);
    } else run = 0;
  }
  return { below, above, longest };
};

/**
 * Storage conditions with their limits as reported from USP <1079.2> (official 1 August 2025) by two
 * makers of monitoring systems, Controlant and Eupry, read 31 December 2026. The chapter itself is sold by USP.
 * Outside `range` but inside `allowed` is a permitted excursion. Beyond it, up to the peak, 24 hours are the most.
 */
export const STORAGE = [
  {
    value: "cold",
    label: "Refrigerated, 2 to 8°C",
    range: [2, 8],
    allowed: [2, 8],
    limit: 8,
    peak: 15,
    hours: 24,
  },
  {
    value: "room",
    label: "Room temperature, 20 to 25°C",
    range: [20, 25],
    allowed: [15, 30],
    limit: 25,
    peak: 40,
    hours: 720,
  },
  {
    value: "hot",
    label: "Hot climates (zone IVb), 15 to 30°C",
    range: [15, 30],
    allowed: [15, 30],
    limit: 30,
    peak: 40,
    hours: 720,
  },
] as const;
