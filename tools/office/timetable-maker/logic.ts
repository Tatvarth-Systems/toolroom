import type { Check } from "@/components/tool/check-list";
import { parseTime } from "@/tools/calculators/timesheet-calculator/logic";
import { WEEKDAYS } from "@/tools/time/_kit/calendar";

import {
  colorOf,
  FAINT,
  fitText,
  INK,
  lineAt,
  MUTED,
  rectAt,
  textAt,
  wrapText,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import {
  isSheetPaper,
  makeSheet,
  sheetSize,
  type SheetPaper,
} from "../_kit/sheet";
import { fields, freeId, list, text, whole } from "../_kit/work";

export const MOST_PERIODS = 16;
export const MOST_SUBJECTS = 30;

export type Period = {
  id: string;
  name: string;
  start: string;
  end: string;
  /** A break runs across all days and takes no subject. */
  isBreak: boolean;
};
export type Subject = {
  id: string;
  name: string;
  /** Teacher, room or anything else shown below the name. */
  note: string;
  /** Lessons wanted in a week; 0 for any number. */
  need: number;
  color: number;
};
export type Timetable = {
  title: string;
  note: string;
  /** Weekdays that are shown, 0 for Sunday. */
  days: number[];
  periods: Period[];
  subjects: Subject[];
  /** Subject of each lesson, by "weekday-period". */
  cells: Record<string, string>;
  paper: SheetPaper;
};

/** Names the cell of a lesson. */
export const cellKey = (day: number, period: string): string =>
  `${day}-${period}`;

/** Writes minutes after midnight as a time field needs it, such as "08:40". */
const clock = (minutes: number): string =>
  [Math.floor(minutes / 60) % 24, minutes % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

/** Builds the times of a day from its start, the length of a lesson and the breaks. */
export const buildPeriods = ({
  start,
  count,
  length,
  breaks,
}: {
  start: string;
  count: number;
  length: number;
  /** Breaks by the number of the lesson they follow. */
  breaks: readonly { after: number; length: number; name: string }[];
}): Period[] => {
  let now = parseTime(start) ?? 8 * 60;
  const periods: Period[] = [];
  /** Adds an entry that follows on the one before. */
  const add = (name: string, minutes: number, isBreak: boolean) => {
    periods.push({
      id: String(periods.length + 1),
      name,
      start: clock(now),
      end: clock(now + minutes),
      isBreak,
    });
    now += minutes;
  };
  for (let index = 1; index <= count; index += 1) {
    add(String(index), length, false);
    const pause = breaks.find(({ after }) => after === index);
    if (pause && index < count) add(pause.name, pause.length, true);
  }
  return periods.slice(0, MOST_PERIODS);
};

/** Lists the lessons of a week in the order in which they are filled: the first lesson of each day, then the second. */
const slotsOf = ({ days, periods }: Timetable) =>
  periods
    .filter(({ isBreak }) => !isBreak)
    .flatMap(({ id }) => days.map((day) => ({ day, period: id })));

/** Counts the lessons that each subject has in the days and periods shown. */
export const countLessons = (table: Timetable): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const { day, period } of slotsOf(table)) {
    const subject = table.cells[cellKey(day, period)];
    if (subject) counts.set(subject, (counts.get(subject) ?? 0) + 1);
  }
  return counts;
};

/** Puts the lessons that are still missing into empty places, spread over the week. */
export const fillTimetable = (table: Timetable): Timetable => {
  const cells = { ...table.cells };
  const counts = countLessons(table);
  const left = new Map(
    table.subjects.map(({ id, need }) => [id, need - (counts.get(id) ?? 0)]),
  );
  const lessons = table.periods.filter(({ isBreak }) => !isBreak);
  for (const { day, period } of slotsOf(table)) {
    const key = cellKey(day, period);
    if (cells[key]) continue;
    const at = lessons.findIndex(({ id }) => id === period);
    /** Counts how often a subject is on this day already. */
    const today = (subject: string) =>
      lessons.filter(({ id }) => cells[cellKey(day, id)] === subject).length;
    /** Tells whether a subject is in the lesson before or after. */
    const isNext = (subject: string) =>
      [at - 1, at + 1].some(
        (other) =>
          lessons[other] && cells[cellKey(day, lessons[other].id)] === subject,
      );
    const best = table.subjects
      .filter(({ id }) => (left.get(id) ?? 0) > 0)
      .map(({ id }) => ({
        id,
        // Once a day comes first, then no two in a row, then what has most lessons left.
        rank: today(id) * 1000 + Number(isNext(id)) * 100 - (left.get(id) ?? 0),
      }))
      .sort((a, b) => a.rank - b.rank)
      .at(0);
    if (!best) break;
    cells[key] = best.id;
    left.set(best.id, (left.get(best.id) ?? 0) - 1);
  }
  return { ...table, cells };
};

/** Takes a subject out, along with its lessons. */
export const removeSubject = (table: Timetable, id: string): Timetable => ({
  ...table,
  subjects: table.subjects.filter((subject) => subject.id !== id),
  cells: Object.fromEntries(
    Object.entries(table.cells).filter(([, subject]) => subject !== id),
  ),
});

/** Puts in new times. Lessons keep their place in the day: the third stays the third. */
export const replacePeriods = (
  table: Timetable,
  periods: Period[],
): Timetable => {
  const before = table.periods.filter(({ isBreak }) => !isBreak);
  const after = periods.filter(({ isBreak }) => !isBreak);
  const cells: Record<string, string> = {};
  for (const day of WEEKDAYS.keys())
    before.forEach(({ id }, index) => {
      const subject = table.cells[cellKey(day, id)];
      if (subject && after[index])
        cells[cellKey(day, after[index].id)] = subject;
    });
  return { ...table, periods, cells };
};

/** Adds a lesson or break after the last one, with the same length. */
export const addPeriod = (table: Timetable, isBreak: boolean): Timetable => {
  const last = table.periods.at(-1);
  const start = parseTime(last?.end ?? "") ?? 8 * 60;
  const lessons = table.periods.filter((period) => !period.isBreak).length;
  return {
    ...table,
    periods: [
      ...table.periods,
      {
        id: freeId(table.periods),
        name: isBreak ? "Break" : String(lessons + 1),
        start: clock(start),
        end: clock(start + (isBreak ? 20 : 40)),
        isBreak,
      },
    ],
  };
};

/** Finds times that don't fit together and subjects with too few or too many lessons. */
export const checkTimetable = (table: Timetable): Check[] => {
  const checks: Check[] = [];
  table.periods.forEach(({ name, start, end, isBreak }, index) => {
    const label = isBreak ? name || "Break" : `Lesson ${name || index + 1}`;
    const [from, to] = [parseTime(start), parseTime(end)];
    if (from === undefined || to === undefined) return;
    if (to <= from)
      checks.push({
        level: "missing",
        text: `${label} ends before it starts.`,
      });
    const before = parseTime(table.periods[index - 1]?.end ?? "");
    if (before !== undefined && from < before)
      checks.push({
        level: "missing",
        text: `${label} starts at ${start}, before the one above it is over.`,
      });
  });
  const counts = countLessons(table);
  for (const { id, name, need } of table.subjects) {
    const count = counts.get(id) ?? 0;
    if (!need || count === need) continue;
    checks.push({
      level: count > need ? "missing" : "advice",
      text: `${name || "A subject without a name"}: ${count} of ${need} lessons are placed.`,
    });
  }
  const slots = slotsOf(table);
  const free = slots.filter(
    ({ day, period }) => !table.cells[cellKey(day, period)],
  ).length;
  const wanted = table.subjects.reduce((sum, { need }) => sum + need, 0);
  if (wanted > slots.length)
    checks.push({
      level: "missing",
      text: `The subjects need ${wanted} lessons, but the week has room for ${slots.length}.`,
    });
  if (!checks.length && slots.length)
    checks.push({
      level: "good",
      text: free
        ? `Everything fits. ${free} ${free === 1 ? "lesson is" : "lessons are"} free.`
        : "Every lesson is filled and the times fit together.",
    });
  return checks;
};

/** Returns the example shown at first. */
export const exampleTimetable = (): Timetable => {
  const subjects = [
    ["English", "Ms. Rao", 6],
    ["Hindi", "Mr. Khan", 5],
    ["Maths", "Ms. Joshi", 7],
    ["Science", "Mr. Nair, Lab 2", 6],
    ["Social Science", "Ms. Mehta", 5],
    ["Computer", "Room 12", 3],
    ["Sports", "Ground", 2],
    ["Art", "", 2],
  ] as const;
  return fillTimetable({
    title: "Class 8 B",
    note: "2027-28",
    days: [1, 2, 3, 4, 5, 6],
    periods: buildPeriods({
      start: "08:00",
      count: 6,
      length: 40,
      breaks: [{ after: 3, length: 20, name: "Break" }],
    }),
    subjects: subjects.map(([name, note, need], index) => ({
      id: String(index + 1),
      name,
      note,
      need,
      color: index,
    })),
    cells: {},
    paper: "a4",
  });
};

/** Reads a saved timetable field by field. */
export const restoreTimetable = (saved: unknown): Timetable | undefined => {
  const from = fields(saved);
  if (!Array.isArray(from.periods) || !Array.isArray(from.subjects))
    return undefined;
  /** Drops entries whose id is missing or used twice. */
  const unique = <T extends { id: string }>(entries: readonly T[]): T[] =>
    entries.filter(
      ({ id }, index) =>
        /^\d+$/.test(id) &&
        entries.findIndex((other) => other.id === id) === index,
    );
  /** Reads a time or leaves it blank. */
  const time = (value: unknown) =>
    parseTime(text(value, 5)) === undefined ? "" : text(value, 5);
  const periods = unique(
    list(from.periods, MOST_PERIODS, (entry): Period => {
      const period = fields(entry);
      return {
        id: text(period.id, 9),
        name: text(period.name, 40),
        start: time(period.start),
        end: time(period.end),
        isBreak: period.isBreak === true,
      };
    }),
  );
  const subjects = unique(
    list(from.subjects, MOST_SUBJECTS, (entry): Subject => {
      const subject = fields(entry);
      return {
        id: text(subject.id, 9),
        name: text(subject.name, 80),
        note: text(subject.note, 80),
        need: whole(subject.need, 0, 99, 0),
        color: whole(subject.color, 0, 99, 0),
      };
    }),
  );
  const cells: Record<string, string> = {};
  const kept = fields(from.cells);
  for (const day of WEEKDAYS.keys())
    for (const { id } of periods) {
      const subject = kept[cellKey(day, id)];
      if (subjects.some((one) => one.id === subject))
        cells[cellKey(day, id)] = String(subject);
    }
  const days = [...new Set(list(from.days, 7, (day) => whole(day, 0, 6, 1)))];
  return {
    title: text(from.title),
    note: text(from.note),
    days: days.length ? days : [1, 2, 3, 4, 5],
    periods,
    subjects,
    cells,
    paper: isSheetPaper(from.paper) ? from.paper : "a4",
  };
};

const MARGIN = 10;

/** Draws the timetable on one landscape page: days across, times down. */
export const drawTimetable = (table: Timetable, measure: Measure): Drawing => {
  const [width, height] = sheetSize(table.paper, true);
  const scale = Math.min(width, height) / 210;
  const { days, periods } = table;
  const top = MARGIN + 15 * scale;
  const headRow = 9 * scale;
  const names = 27 * scale;
  const column = (width - 2 * MARGIN - names) / Math.max(1, days.length);
  // A break needs less room than a lesson.
  const shares = periods.map(({ isBreak }) => (isBreak ? 0.45 : 1));
  const unit =
    (height - MARGIN - top - headRow) /
    Math.max(
      1,
      shares.reduce((sum, share) => sum + share, 0),
    );
  const bottom = top + headRow + unit * shares.reduce((a, b) => a + b, 0);
  const title = fitText(
    table.title.trim() || "Timetable",
    (width - 2 * MARGIN) * 0.65,
    8.5 * scale,
    measure,
    true,
  );
  const parts = [
    textAt(title, MARGIN, MARGIN + 8 * scale, {
      size: 8.5 * scale,
      bold: true,
    }),
    textAt(
      fitText(
        table.note.trim(),
        (width - 2 * MARGIN) * 0.32,
        5 * scale,
        measure,
      ),
      width - MARGIN,
      MARGIN + 8 * scale,
      { size: 5 * scale, color: MUTED, anchor: "end" },
    ),
    rectAt(MARGIN, top, width - 2 * MARGIN, headRow, INK),
    ...days.map((day, index) =>
      textAt(
        column > 24 * scale ? WEEKDAYS[day] : WEEKDAYS[day].slice(0, 3),
        MARGIN + names + column * (index + 0.5),
        top + 6.2 * scale,
        { size: 4.2 * scale, color: "#fff", bold: true, anchor: "middle" },
      ),
    ),
  ];
  let y = top + headRow;
  periods.forEach((period, row) => {
    const tall = unit * shares[row];
    const times = [period.start, period.end].filter(Boolean).join(" – ");
    if (period.isBreak) {
      parts.push(
        rectAt(MARGIN, y, width - 2 * MARGIN, tall, FAINT),
        textAt(times, MARGIN + 2 * scale, y + tall / 2 + 1.1 * scale, {
          size: Math.min(3.2 * scale, tall * 0.7),
          color: MUTED,
        }),
        textAt(
          fitText(
            period.name || "Break",
            column * days.length - 4,
            Math.min(4 * scale, tall * 0.7),
            measure,
            true,
          ),
          MARGIN + names + (column * days.length) / 2,
          y + tall / 2 + 1.4 * scale,
          {
            size: Math.min(4 * scale, tall * 0.7),
            color: MUTED,
            bold: true,
            anchor: "middle",
          },
        ),
      );
    } else {
      const size = Math.min(4.6 * scale, tall * 0.26);
      parts.push(
        textAt(
          fitText(period.name, names - 4 * scale, size, measure, true),
          MARGIN + 2 * scale,
          y + tall / 2 - (times ? 0.2 * scale : -1.5 * scale),
          { size, bold: true },
        ),
        textAt(times, MARGIN + 2 * scale, y + tall / 2 + 4 * scale, {
          size: Math.min(3.2 * scale, tall * 0.2),
          color: MUTED,
        }),
      );
      days.forEach((day, index) => {
        const subject = table.subjects.find(
          ({ id }) => id === table.cells[cellKey(day, period.id)],
        );
        if (!subject) return;
        const { fill, ink } = colorOf(subject.color);
        const x = MARGIN + names + column * index;
        const lines = wrapText(
          subject.name,
          column - 4 * scale,
          size,
          tall > size * 4 ? 2 : 1,
          measure,
          true,
        );
        const small = size * 0.74;
        const note = fitText(subject.note, column - 4 * scale, small, measure);
        const high = lines.length * size * 1.15 + (note ? small * 1.25 : 0);
        let base = y + (tall - high) / 2 + size * 0.88;
        parts.push(rectAt(x, y, column, tall, fill));
        for (const line of lines) {
          parts.push(
            textAt(line, x + column / 2, base, {
              size,
              color: ink,
              bold: true,
              anchor: "middle",
            }),
          );
          base += size * 1.15;
        }
        parts.push(
          textAt(note, x + column / 2, base - size * 0.1, {
            size: small,
            color: ink,
            anchor: "middle",
          }),
        );
      });
    }
    parts.push(lineAt(MARGIN, y, width - MARGIN, y, "#a8a29e"));
    if (!period.isBreak)
      for (let index = 0; index <= days.length; index += 1)
        parts.push(
          lineAt(
            MARGIN + names + column * index,
            y,
            MARGIN + names + column * index,
            y + tall,
            "#a8a29e",
          ),
        );
    y += tall;
  });
  parts.push(
    rectAt(
      MARGIN,
      top,
      width - 2 * MARGIN,
      bottom - top,
      "none",
      'stroke="#a8a29e"',
    ),
  );
  return makeSheet(parts.filter(Boolean), width, height);
};
