import { formatDay, parseDay, toIsoDate, type DayNumber } from "@/lib/dates";
import {
  hoursText,
  parseTime,
} from "@/tools/calculators/timesheet-calculator/logic";
import { weekdayOf, WEEKDAYS } from "@/tools/time/_kit/calendar";

import {
  colorOf,
  FAINT,
  fitText,
  INK,
  LINE,
  lineAt,
  makeDrawing,
  MUTED,
  rectAt,
  textAt,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import { fields, list, text, whole } from "../_kit/work";

export type Shift = {
  id: string;
  name: string;
  /** "HH:MM"; a shift that finishes before it starts ends the next day. */
  start: string;
  finish: string;
  /** Unpaid break in minutes. */
  rest: number;
  /** People needed on every day. */
  need: number;
  color: number;
};

export type Person = {
  id: string;
  name: string;
  role: string;
  /** Most hours in a week; 0 takes the limit for everyone. */
  most: number;
};

export type Rota = {
  title: string;
  /** First day as YYYY-MM-DD. */
  start: string;
  weeks: number;
  shifts: Shift[];
  people: Person[];
  /** For each person, what they do on every day: a shift's id, LEAVE, or nothing. */
  cells: Record<string, string[]>;
  /** Most hours in a week. */
  weekHours: number;
  /** Least hours between two shifts. */
  gapHours: number;
  /** Most working days in a row. */
  rowDays: number;
};

export const LEAVE = "leave";
export const MOST_PEOPLE = 60;
export const MOST_SHIFTS = 8;
export const MOST_WEEKS = 5;
const DAY = 1440;

/** Finds the first day of a rota; undefined while the date is incomplete. */
export const firstDay = (rota: Rota): DayNumber | undefined =>
  parseDay(rota.start);

/** Returns the minutes from the start to the end of a shift; undefined while a time is missing. */
const span = ({ start, finish }: Shift) => {
  const [from, to] = [parseTime(start), parseTime(finish)];
  if (from === undefined || to === undefined) return undefined;
  return { from, to: to <= from ? to + DAY : to };
};

/** Returns the paid minutes of a shift. */
export const paidMinutes = (shift: Shift): number => {
  const times = span(shift);
  return times ? Math.max(0, times.to - times.from - shift.rest) : 0;
};

/** Writes the times of a shift, e.g. "09:00–17:30". */
export const timesOf = ({ start, finish }: Shift): string =>
  start && finish ? `${start}–${finish}` : "";

/** Finds shifts by their id. */
const shiftMap = (rota: Rota) =>
  new Map(rota.shifts.map((shift) => [shift.id, shift]));

/** Returns what a person does on a day. */
export const cellOf = (rota: Rota, person: string, day: number): string =>
  rota.cells[person]?.[day] ?? "";

/** Puts something into one cell. */
export const setCell = (
  rota: Rota,
  person: string,
  day: number,
  value: string,
): Rota => {
  const row = Array.from({ length: rota.weeks * 7 }, (_, index) =>
    index === day ? value : cellOf(rota, person, index),
  );
  return { ...rota, cells: { ...rota.cells, [person]: row } };
};

/** Adds up a person's paid minutes in one week, or in all of them. */
export const minutesOf = (
  rota: Rota,
  person: string,
  week?: number,
): number => {
  const shifts = shiftMap(rota);
  const [from, to] =
    week === undefined ? [0, rota.weeks * 7] : [week * 7, week * 7 + 7];
  let sum = 0;
  for (let day = from; day < to; day += 1) {
    const shift = shifts.get(cellOf(rota, person, day));
    if (shift) sum += paidMinutes(shift);
  }
  return sum;
};

/** Returns the most minutes a person may work in a week. */
const limitOf = (rota: Rota, person: Person): number =>
  (person.most || rota.weekHours) * 60;

/** Measures the rest in minutes between a shift and the one some days later; undefined when a time is missing. */
const restBetween = (
  earlier: Shift,
  later: Shift,
  days = 1,
): number | undefined => {
  const [before, after] = [span(earlier), span(later)];
  return before && after ? after.from + days * DAY - before.to : undefined;
};

export type Problem = {
  text: string;
  /** Cells to mark, as "person:day". */
  cells: string[];
};

/** Writes a day of the rota, e.g. "Mon 28 Dec". */
export const dayName = (rota: Rota, day: number): string => {
  const first = firstDay(rota);
  if (first === undefined) return `Day ${day + 1}`;
  const date = first + day;
  return `${WEEKDAYS[weekdayOf(date)].slice(0, 3)} ${formatDay(date).replace(/ \d+$/, "")}`;
};

/** Returns how someone is called, also when the name is still blank. */
export const nameOf = (rota: Rota, id: string): string => {
  const index = rota.people.findIndex((person) => person.id === id);
  return rota.people[index]?.name.trim() || `Person ${index + 1}`;
};

/** Finds shifts with too few people, too little rest, too many hours and too many days in a row. */
export const checkRota = (rota: Rota): Problem[] => {
  const shifts = shiftMap(rota);
  const days = rota.weeks * 7;
  const problems: Problem[] = [];
  for (const shift of rota.shifts) {
    if (!shift.need) continue;
    const short: string[] = [];
    for (let day = 0; day < days; day += 1) {
      const there = rota.people.filter(
        ({ id }) => cellOf(rota, id, day) === shift.id,
      ).length;
      if (there < shift.need)
        short.push(`${dayName(rota, day)} (${there} of ${shift.need})`);
    }
    if (short.length)
      problems.push({
        text: `${shift.name || "A shift"} is short of people on ${short.slice(0, 4).join(", ")}${short.length > 4 ? ` and ${short.length - 4} more days` : ""}.`,
        cells: [],
      });
  }
  for (const person of rota.people) {
    const name = nameOf(rota, person.id);
    for (let week = 0; week < rota.weeks; week += 1) {
      const minutes = minutesOf(rota, person.id, week);
      const limit = limitOf(rota, person);
      if (minutes > limit)
        problems.push({
          text: `${name} has ${hoursText(minutes)}${rota.weeks > 1 ? ` in week ${week + 1}` : ""}, more than ${hoursText(limit)}.`,
          cells: [],
        });
    }
    let row = 0;
    for (let day = 0; day <= days; day += 1) {
      const shift = shifts.get(cellOf(rota, person.id, day));
      if (shift) {
        row += 1;
        const before = shifts.get(cellOf(rota, person.id, day - 1));
        const rest = before && restBetween(before, shift);
        if (rest !== undefined && rest < rota.gapHours * 60)
          problems.push({
            text:
              rest < 0
                ? `${name}: the shifts on ${dayName(rota, day - 1)} and ${dayName(rota, day)} overlap.`
                : `${name} has only ${hoursText(rest)} between the shifts on ${dayName(rota, day - 1)} and ${dayName(rota, day)}.`,
            cells: [`${person.id}:${day - 1}`, `${person.id}:${day}`],
          });
        continue;
      }
      if (row > rota.rowDays) {
        const last = day - 1;
        problems.push({
          text: `${name} works ${row} days in a row, from ${dayName(rota, day - row)} to ${dayName(rota, last)}.`,
          cells: Array.from(
            { length: row },
            (_, index) => `${person.id}:${last - index}`,
          ),
        });
      }
      row = 0;
    }
  }
  return problems;
};

/** Compares the hours the shifts need in a week with those the people may work; leave isn't counted. */
export const weekLoad = (rota: Rota): { needed: number; possible: number } => {
  const longest = Math.max(0, ...rota.shifts.map(paidMinutes));
  return {
    needed: rota.shifts.reduce(
      (sum, shift) => sum + shift.need * paidMinutes(shift) * 7,
      0,
    ),
    possible: rota.people.reduce(
      (sum, person) =>
        sum +
        Math.min(limitOf(rota, person), Math.min(rota.rowDays, 7) * longest),
      0,
    ),
  };
};

/** Counts the working days that a new one on this day would join, itself included. */
const rowWith = (
  rota: Rota,
  shifts: ReadonlyMap<string, Shift>,
  person: string,
  day: number,
): number => {
  let [from, to] = [day, day];
  while (shifts.has(cellOf(rota, person, from - 1))) from -= 1;
  while (shifts.has(cellOf(rota, person, to + 1))) to += 1;
  return to - from + 1;
};

/**
 * Fills empty cells until every shift has the people it needs, within the limits for hours, rest and
 * days in a row. Whoever has the fewest hours comes first, so work and days off are shared evenly.
 */
export const fillRota = (rota: Rota): Rota => {
  const shifts = shiftMap(rota);
  const cells = Object.fromEntries(
    rota.people.map(({ id }) => [
      id,
      Array.from({ length: rota.weeks * 7 }, (_, day) => cellOf(rota, id, day)),
    ]),
  );
  const next = { ...rota, cells };
  for (let day = 0; day < rota.weeks * 7; day += 1)
    for (const shift of rota.shifts) {
      const week = Math.floor(day / 7);
      let open =
        shift.need -
        rota.people.filter(({ id }) => cells[id][day] === shift.id).length;
      while (open > 0) {
        const free = rota.people
          .map((person, index) => {
            const before = shifts.get(cellOf(next, person.id, day - 1));
            const after = shifts.get(cellOf(next, person.id, day + 1));
            const minutes = minutesOf(next, person.id, week);
            const rests = [
              before && restBetween(before, shift),
              after && restBetween(shift, after),
            ];
            return {
              id: person.id,
              index,
              // Someone with a lower limit is as busy with fewer hours.
              load: minutes / limitOf(rota, person),
              all: minutesOf(next, person.id),
              changes: before && before.id !== shift.id ? 1 : 0,
              fits:
                cells[person.id][day] === "" &&
                minutes + paidMinutes(shift) <= limitOf(rota, person) &&
                rests.every(
                  (rest) => rest === undefined || rest >= rota.gapHours * 60,
                ) &&
                rowWith(next, shifts, person.id, day) <= rota.rowDays,
            };
          })
          .filter(({ fits }) => fits)
          .toSorted(
            (a, b) =>
              a.load - b.load ||
              a.all - b.all ||
              a.changes - b.changes ||
              a.index - b.index,
          );
        if (!free.length) break;
        cells[free[0].id][day] = shift.id;
        open -= 1;
      }
    }
  return next;
};

/** Empties every shift but keeps leave. */
export const clearShifts = (rota: Rota): Rota => ({
  ...rota,
  cells: Object.fromEntries(
    Object.entries(rota.cells).map(([id, row]) => [
      id,
      row.map((cell) => (cell === LEAVE ? LEAVE : "")),
    ]),
  ),
});

/** Copies the shifts of the first week to the others; leave stays where it is. */
export const repeatWeek = (rota: Rota): Rota => ({
  ...rota,
  cells: Object.fromEntries(
    rota.people.map(({ id }) => [
      id,
      Array.from({ length: rota.weeks * 7 }, (_, day) => {
        const own = cellOf(rota, id, day);
        if (day < 7 || own === LEAVE) return own;
        const first = cellOf(rota, id, day % 7);
        return first === LEAVE ? "" : first;
      }),
    ]),
  ),
});

/** Moves on to the time after this rota with the same people and shifts; leave is not carried over. */
export const nextRota = (rota: Rota): Rota => {
  const first = firstDay(rota);
  return {
    ...rota,
    start: first === undefined ? rota.start : toIsoDate(first + rota.weeks * 7),
    cells: Object.fromEntries(
      Object.entries(rota.cells).map(([id, row]) => [
        id,
        row.map((cell) => (cell === LEAVE ? "" : cell)),
      ]),
    ),
  };
};

/** Removes a shift and everything planned for it. */
export const removeShift = (rota: Rota, id: string): Rota => ({
  ...rota,
  shifts: rota.shifts.filter((shift) => shift.id !== id),
  cells: Object.fromEntries(
    Object.entries(rota.cells).map(([person, row]) => [
      person,
      row.map((cell) => (cell === id ? "" : cell)),
    ]),
  ),
});

/** Removes a person with their row. */
export const removePerson = (rota: Rota, id: string): Rota => ({
  ...rota,
  people: rota.people.filter((person) => person.id !== id),
  cells: Object.fromEntries(
    Object.entries(rota.cells).filter(([person]) => person !== id),
  ),
});

/** Writes the message for one person, ready for a chat. */
export const messageFor = (rota: Rota, person: string): string => {
  const shifts = shiftMap(rota);
  const lines = Array.from({ length: rota.weeks * 7 }, (_, day) => {
    const cell = cellOf(rota, person, day);
    const shift = shifts.get(cell);
    const what = shift
      ? [shift.name, timesOf(shift)].filter(Boolean).join(" ")
      : cell === LEAVE
        ? "Leave"
        : "Off";
    return `${dayName(rota, day)}: ${what}`;
  });
  return [
    `${rota.title.trim() || "Rota"} for ${nameOf(rota, person)}`,
    "",
    ...lines,
    "",
    `Total: ${hoursText(minutesOf(rota, person))}`,
  ].join("\n");
};

/** Writes the rota as rows for a spreadsheet. */
export const rotaRows = (rota: Rota): string[][] => {
  const shifts = shiftMap(rota);
  const days = Array.from({ length: rota.weeks * 7 }, (_, day) => day);
  return [
    ["Name", "Role", ...days.map((day) => dayName(rota, day)), "Hours"],
    ...rota.people.map((person) => [
      nameOf(rota, person.id),
      person.role,
      ...days.map((day) => {
        const cell = cellOf(rota, person.id, day);
        const shift = shifts.get(cell);
        return shift
          ? [shift.name, timesOf(shift)].filter(Boolean).join(" ")
          : cell === LEAVE
            ? "Leave"
            : "";
      }),
      String(Math.round((minutesOf(rota, person.id) / 60) * 100) / 100),
    ]),
  ];
};

const NAME = 150;
const COLUMN = 92;
const HOURS = 64;
const ROW = 38;
const HEAD = 34;
const EDGE = 24;

/** Draws the rota as a table for each week, with a key of the shifts. */
export const drawRota = (rota: Rota, measure: Measure): Drawing => {
  const shifts = shiftMap(rota);
  const width = EDGE * 2 + NAME + COLUMN * 7 + HOURS;
  const right = width - EDGE;
  const first = firstDay(rota);
  const parts: string[] = [
    textAt(
      fitText(
        rota.title.trim() || "Staff rota",
        width - 260,
        20,
        measure,
        true,
      ),
      EDGE,
      EDGE + 18,
      { size: 20, bold: true },
    ),
    first === undefined
      ? ""
      : textAt(
          `${formatDay(first)} to ${formatDay(first + rota.weeks * 7 - 1)}`,
          right,
          EDGE + 16,
          { size: 13, color: MUTED, anchor: "end" },
        ),
  ];
  let y = EDGE + 36;
  for (let week = 0; week < rota.weeks; week += 1) {
    parts.push(
      rectAt(EDGE, y, right - EDGE, HEAD, FAINT),
      textAt(rota.weeks > 1 ? `Week ${week + 1}` : "Name", EDGE + 8, y + 22, {
        bold: true,
      }),
      textAt("Hours", right - 8, y + 22, { bold: true, anchor: "end" }),
    );
    for (let column = 0; column < 7; column += 1)
      parts.push(
        textAt(
          dayName(rota, week * 7 + column),
          EDGE + NAME + COLUMN * (column + 0.5),
          y + 22,
          { bold: true, anchor: "middle" },
        ),
      );
    y += HEAD;
    for (const person of rota.people) {
      const role = person.role.trim();
      parts.push(
        textAt(
          fitText(nameOf(rota, person.id), NAME - 16, 13, measure, true),
          EDGE + 8,
          y + (role ? 17 : 24),
          { size: 13, bold: true },
        ),
        textAt(fitText(role, NAME - 16, 11, measure), EDGE + 8, y + 31, {
          size: 11,
          color: MUTED,
        }),
        textAt(
          hoursText(minutesOf(rota, person.id, week))
            .replace(" min", "")
            .replace(/ h (\d+)$/, ":$1 h"),
          right - 8,
          y + 24,
          { anchor: "end" },
        ),
      );
      for (let column = 0; column < 7; column += 1) {
        const cell = cellOf(rota, person.id, week * 7 + column);
        const shift = shifts.get(cell);
        const x = EDGE + NAME + COLUMN * column;
        if (cell === LEAVE)
          parts.push(
            textAt("Leave", x + COLUMN / 2, y + 24, {
              color: MUTED,
              anchor: "middle",
            }),
          );
        if (!shift) continue;
        const { fill, ink } = colorOf(shift.color);
        const times = timesOf(shift);
        parts.push(
          rectAt(x + 2, y + 2, COLUMN - 4, ROW - 4, fill, 'rx="4"'),
          textAt(
            fitText(shift.name || "Shift", COLUMN - 12, 12, measure, true),
            x + COLUMN / 2,
            y + (times ? 17 : 24),
            { color: ink, bold: true, anchor: "middle" },
          ),
          textAt(times, x + COLUMN / 2, y + 30, {
            size: 11,
            color: ink,
            anchor: "middle",
          }),
        );
      }
      y += ROW;
      parts.push(lineAt(EDGE, y, right, y, LINE));
    }
    y += 20;
  }
  let x = EDGE;
  for (const shift of rota.shifts) {
    const label = `${shift.name || "Shift"} ${timesOf(shift)}${shift.rest ? `, ${shift.rest} min break` : ""}`;
    const room = measure(label, 12) + 40;
    if (x > EDGE && x + room > right) {
      x = EDGE;
      y += 22;
    }
    const { fill, line } = colorOf(shift.color);
    parts.push(
      rectAt(x, y, 14, 14, fill, `stroke="${line}" rx="3"`),
      textAt(fitText(label, right - x - 20, 12, measure), x + 20, y + 11.5, {
        color: INK,
      }),
    );
    x += room;
  }
  return makeDrawing(parts, width, y + 14 + EDGE);
};

/** Finds the Monday on or after a day. */
const mondayFrom = (day: DayNumber): DayNumber =>
  day + ((8 - weekdayOf(day)) % 7);

/** A small shop with two shifts, starting next Monday. */
export const exampleRota = (today: DayNumber): Rota =>
  fillRota({
    title: "Shop rota",
    start: toIsoDate(mondayFrom(today)),
    weeks: 1,
    shifts: [
      {
        id: "1",
        name: "Morning",
        start: "08:00",
        finish: "16:30",
        rest: 30,
        need: 2,
        color: 0,
      },
      {
        id: "2",
        name: "Evening",
        start: "13:30",
        finish: "22:00",
        rest: 30,
        need: 2,
        color: 1,
      },
    ],
    people: [
      { id: "1", name: "Asha", role: "Manager", most: 0 },
      { id: "2", name: "Bilal", role: "Counter", most: 0 },
      { id: "3", name: "Charu", role: "Counter", most: 0 },
      { id: "4", name: "Dev", role: "Stock", most: 0 },
      { id: "5", name: "Esha", role: "Part-time", most: 24 },
      { id: "6", name: "Farid", role: "Counter", most: 0 },
    ],
    cells: { "3": ["", "", LEAVE] },
    weekHours: 48,
    gapHours: 11,
    rowDays: 6,
  });

/** Rebuilds a rota from saved data; undefined when it isn't one. */
export const restoreRota = (saved: unknown): Rota | undefined => {
  const data = fields(saved);
  if (!Array.isArray(data.shifts) || !Array.isArray(data.people))
    return undefined;
  /** Reads a time or leaves it blank. */
  const time = (value: unknown) =>
    parseTime(text(value, 5)) === undefined ? "" : text(value, 5);
  /** Drops entries whose id is missing or used twice. */
  const unique = <T extends { id: string }>(entries: readonly T[]): T[] =>
    entries.filter(
      ({ id }, index) =>
        /^\d+$/.test(id) &&
        entries.findIndex((other) => other.id === id) === index,
    );
  const shifts = unique(
    list(data.shifts, MOST_SHIFTS, (entry): Shift => {
      const shift = fields(entry);
      return {
        id: text(shift.id, 9),
        name: text(shift.name, 40),
        start: time(shift.start),
        finish: time(shift.finish),
        rest: whole(shift.rest, 0, 600, 0),
        need: whole(shift.need, 0, 99, 0),
        color: whole(shift.color, 0, 99, 0),
      };
    }),
  );
  const people = unique(
    list(data.people, MOST_PEOPLE, (entry): Person => {
      const person = fields(entry);
      return {
        id: text(person.id, 9),
        name: text(person.name, 80),
        role: text(person.role, 80),
        most: whole(person.most, 0, 168, 0),
      };
    }),
  );
  const weeks = whole(data.weeks, 1, MOST_WEEKS, 1);
  const known = new Set(["", LEAVE, ...shifts.map(({ id }) => id)]);
  const rows = fields(data.cells);
  return {
    title: text(data.title),
    start:
      parseDay(text(data.start, 10)) === undefined ? "" : text(data.start, 10),
    weeks,
    shifts,
    people,
    cells: Object.fromEntries(
      people.map(({ id }) => {
        const row = Array.isArray(rows[id]) ? (rows[id] as unknown[]) : [];
        return [
          id,
          Array.from({ length: weeks * 7 }, (_, day) =>
            known.has(text(row[day], 9)) ? text(row[day], 9) : "",
          ),
        ];
      }),
    ),
    weekHours: whole(data.weekHours, 1, 168, 48),
    gapHours: whole(data.gapHours, 0, 24, 11),
    rowDays: whole(data.rowDays, 1, 31, 6),
  };
};
