import type { Check } from "@/components/tool/check-list";
import {
  daysInMonth,
  MONTH_NAMES,
  parseDay,
  shiftMonth,
  toIsoDate,
  type DayNumber,
} from "@/lib/dates";
import type { CurrencyCode } from "@/lib/home-currency";
import { weekdayOf, WEEKDAYS } from "@/tools/time/_kit/calendar";
import { isoWeek } from "@/tools/time/week-number-calculator/logic";

import {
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
  GAZETTED,
  HOLIDAY_YEAR,
  NATIONAL,
  RESTRICTED,
  type Holiday,
} from "../_kit/holidays";
import {
  isSheetPaper,
  makeSheet,
  readColor,
  sheetSize,
  tint,
  type SheetPaper,
} from "../_kit/sheet";
import { fields, text, whole } from "../_kit/work";
import {
  isRegion,
  isYearKnown,
  publicHolidays,
  REGIONS,
  toHoliday,
  type RegionId,
} from "../_kit/world-holidays";

export const LAYOUTS = [
  { value: "month", label: "A page for each month" },
  { value: "year", label: "12 months on a page" },
] as const;
export const INDIAN_HOLIDAYS = [
  { value: "gazetted", label: "India: government" },
  { value: "all", label: "India: government and optional" },
  { value: "national", label: "India: three national days" },
] as const;

export type HolidayChoice =
  (typeof INDIAN_HOLIDAYS)[number]["value"] | RegionId | "none";

export const HOLIDAYS: readonly { value: HolidayChoice; label: string }[] = [
  { value: "none", label: "None" },
  ...REGIONS.map(({ value, label }) => ({ value, label })),
  ...INDIAN_HOLIDAYS,
];

export const MOST_MONTHS = 24;
export const FIRST_YEAR = 1900;
export const LAST_YEAR = 2100;

export type Calendar = {
  layout: (typeof LAYOUTS)[number]["value"];
  /** First month, such as "2027-01". */
  start: string;
  months: number;
  /** 0 for Sunday, 1 for Monday. */
  weekStart: 0 | 1;
  paper: SheetPaper;
  isWide: boolean;
  color: string;
  title: string;
  holidays: HolidayChoice;
  hasWeeks: boolean;
  hasNotes: boolean;
  /** Own dates, one on each line, such as "14/02 Asha's birthday". */
  events: string;
  /** Reads 02/14 as 14 February, the way dates are written in the US. */
  isMonthFirst: boolean;
};

/** Holidays that suit the countries whose currency gives them away. */
const HOME_HOLIDAYS: Partial<Record<CurrencyCode, HolidayChoice>> = {
  INR: "gazetted",
  USD: "us",
  GBP: "gb-eng",
  CAD: "ca",
  AUD: "au-nsw",
};

/** Returns the example shown at first: the coming year near the end of one, or else twelve months from now. */
export const exampleCalendar = (
  today: DayNumber,
  home: CurrencyCode = "INR",
): Calendar => {
  const iso = toIsoDate(today);
  const [year, month] = iso.split("-").map(Number);
  const isAmerican = home === "USD";
  const isNorthAmerican = isAmerican || home === "CAD";
  return {
    layout: "month",
    start: month >= 10 ? `${year + 1}-01` : iso.slice(0, 7),
    months: 12,
    weekStart: isNorthAmerican ? 0 : 1,
    paper: isNorthAmerican ? "letter" : "a4",
    isWide: true,
    color: "#c2410c",
    title: "",
    holidays: HOME_HOLIDAYS[home] ?? "none",
    hasWeeks: false,
    hasNotes: false,
    events: isAmerican
      ? "02/14 Ana's birthday\n04/15 Tax day"
      : home === "INR"
        ? "14/02 Asha's birthday\n01/04 New financial year"
        : "14/02 Ana's birthday\n20/06 Summer party",
    isMonthFirst: isAmerican,
  };
};

/** Tells whether a text is a month that can be drawn. */
const isMonth = (value: string): boolean => {
  const year = Number(value.slice(0, 4));
  return (
    /^\d{4}-(?:0[1-9]|1[0-2])$/.test(value) &&
    year >= FIRST_YEAR &&
    year <= LAST_YEAR
  );
};

/** Reads a saved calendar field by field. */
export const restoreCalendar = (saved: unknown): Calendar | undefined => {
  const from = fields(saved);
  const start = text(from.start, 7);
  if (!isMonth(start) || !("events" in from)) return undefined;
  return {
    layout:
      LAYOUTS.find(({ value }) => value === from.layout)?.value ?? "month",
    start,
    months: whole(from.months, 1, MOST_MONTHS, 12),
    weekStart: from.weekStart === 0 ? 0 : 1,
    paper: isSheetPaper(from.paper) ? from.paper : "a4",
    isWide: from.isWide === true,
    color: readColor(from.color, "#c2410c"),
    title: text(from.title),
    holidays:
      HOLIDAYS.find(({ value }) => value === from.holidays)?.value ??
      "gazetted",
    hasWeeks: from.hasWeeks === true,
    hasNotes: from.hasNotes === true,
    events: text(from.events, 50_000),
    isMonthFirst: from.isMonthFirst === true,
  };
};

/** An own date. Without a year it comes back every year. */
export type OwnDate = {
  year?: number;
  month: number;
  date: number;
  name: string;
};

const NUMBERS = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?[\s,:;–-]+(\S.*)$/;
const MONTH_NAMED =
  /^([a-z]{3,9})\.?\s+(\d{1,2})(?:(?:st|nd|rd|th)?,?\s+(\d{4}))?[\s,:;–-]+(\S.*)$/i;
const NAMED = /^(\d{1,2})\s+([a-z]{3,9})\.?(?:\s+(\d{4}))?[\s,:;–-]+(\S.*)$/i;

/** Finds the parts of a line that starts with a date, whichever way it is written. */
const splitLine = (line: string, isMonthFirst: boolean) => {
  const numbers = NUMBERS.exec(line);
  if (numbers) {
    const [, first, second, year, name] = numbers;
    const [date, month] = isMonthFirst ? [second, first] : [first, second];
    return { date, month: Number(month), year, name };
  }
  const dayFirst = NAMED.exec(line);
  const monthFirst = dayFirst ? null : MONTH_NAMED.exec(line);
  const [, date, word, year, name] =
    dayFirst ??
    (monthFirst
      ? [
          "",
          monthFirst[2],
          monthFirst[1],
          monthFirst[3] as string | undefined,
          monthFirst[4],
        ]
      : []);
  if (!date || !word || !name) return undefined;
  const month =
    MONTH_NAMES.findIndex((full) =>
      full.toLowerCase().startsWith(word.toLowerCase()),
    ) + 1;
  return { date, month, year, name };
};

/** Reads own dates, one on each line, and lists the lines that aren't dates. */
export const readEvents = (
  typed: string,
  isMonthFirst = false,
): { events: OwnDate[]; wrong: string[] } => {
  const events: OwnDate[] = [];
  const wrong: string[] = [];
  for (const line of typed.split(/\r\n?|\n/)) {
    const trimmed = line.replace(/\t/g, " ").trim();
    if (!trimmed) continue;
    const parts = splitLine(trimmed, isMonthFirst);
    const month = parts?.month ?? 0;
    const date = Number(parts?.date);
    const year = parts?.year ? Number(parts.year) : undefined;
    // A leap year stands in when there is no year, so that 29 February is allowed.
    const iso = `${year ?? 2028}-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
    if (!parts || parseDay(iso) === undefined) wrong.push(trimmed);
    else events.push({ year, month, date, name: parts.name.trim() });
  }
  return { events, wrong };
};

/** Lists the holidays of a year. Indian festivals are only known for one year; other years get the fixed days. */
export const holidaysIn = (
  year: number,
  choice: Calendar["holidays"],
): readonly Holiday[] => {
  if (choice === "none") return [];
  if (isRegion(choice)) return publicHolidays(choice, year).map(toHoliday);
  if (choice === "national" || year !== HOLIDAY_YEAR) return NATIONAL;
  return choice === "all"
    ? [...GAZETTED, ...RESTRICTED].sort(
        (a, b) => a.month - b.month || a.date - b.date,
      )
    : GAZETTED;
};

/** Lists the months of a calendar, such as "2027-01". */
export const monthsOf = ({ start, months, layout }: Calendar): string[] =>
  Array.from({ length: layout === "year" ? 12 : months }, (_, index) =>
    shiftMonth(start, index),
  );

type DayNotes = { holidays: string[]; events: string[] };

/** Finds what is on each day of a month. */
const notesOf = (
  month: string,
  choice: Calendar["holidays"],
  events: readonly OwnDate[],
): Map<number, DayNotes> => {
  const [year, number] = month.split("-").map(Number);
  const notes = new Map<number, DayNotes>();
  /** Finds or makes the notes of a day. */
  const at = (date: number) => {
    const found = notes.get(date) ?? { holidays: [], events: [] };
    notes.set(date, found);
    return found;
  };
  for (const holiday of holidaysIn(year, choice))
    if (holiday.month === number) at(holiday.date).holidays.push(holiday.name);
  for (const event of events)
    if (event.month === number && (event.year ?? year) === year)
      at(event.date).events.push(event.name);
  return notes;
};

/** Gives the days of a month in rows of a week; undefined outside the month. */
export const weeksOf = (
  month: string,
  weekStart: 0 | 1,
): (number | undefined)[][] => {
  const first = parseDay(`${month}-01`) ?? 0;
  const lead = (weekdayOf(first) - weekStart + 7) % 7;
  const count = daysInMonth(month);
  return Array.from({ length: Math.ceil((lead + count) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, column) => {
      const date = week * 7 + column - lead + 1;
      return date >= 1 && date <= count ? date : undefined;
    }),
  );
};

/** Gives the names of the weekdays in order. */
const weekdayNames = (weekStart: 0 | 1): string[] =>
  Array.from({ length: 7 }, (_, index) => WEEKDAYS[(index + weekStart) % 7]);

const MARGIN = 10;

/** Finds the ISO week of a row, which is the week of its Thursday. */
const weekNumber = (
  month: string,
  row: readonly (number | undefined)[],
  weekStart: 0 | 1,
): number => {
  const column = row.findIndex((date) => date !== undefined);
  const day = (parseDay(`${month}-01`) ?? 0) + (row[column] ?? 1) - 1;
  // The Monday of a row that starts on Sunday is its second day.
  return isoWeek(day - column + (weekStart === 0 ? 1 : 0)).week;
};

/** Draws one month on a page. */
const drawMonth = (
  calendar: Calendar,
  month: string,
  events: readonly OwnDate[],
  measure: Measure,
): Drawing => {
  const { color, weekStart, hasWeeks, hasNotes, title } = calendar;
  const [width, height] = sheetSize(calendar.paper, calendar.isWide);
  const scale = Math.min(width, height) / 210;
  const [year, number] = month.split("-").map(Number);
  const weeks = weeksOf(month, weekStart);
  const notes = notesOf(month, calendar.holidays, events);
  const left = MARGIN + (hasWeeks ? 8 * scale : 0);
  const cell = (width - MARGIN - left) / 7;
  const headTop = MARGIN + 18 * scale;
  const top = headTop + 8 * scale;
  const bottom = height - MARGIN - (hasNotes ? 34 * scale : 0);
  const row = (bottom - top) / weeks.length;
  const parts = [
    textAt(MONTH_NAMES[number - 1], MARGIN, MARGIN + 10 * scale, {
      size: 11 * scale,
      color,
      bold: true,
    }),
    textAt(String(year), width - MARGIN, MARGIN + 10 * scale, {
      size: 11 * scale,
      color: MUTED,
      anchor: "end",
    }),
    title.trim() &&
      textAt(
        fitText(title.trim(), width * 0.36, 5 * scale, measure),
        width / 2,
        MARGIN + 9 * scale,
        { size: 5 * scale, anchor: "middle" },
      ),
    rectAt(left, headTop, cell * 7, 8 * scale, color),
    ...weekdayNames(weekStart).map((name, index) =>
      textAt(
        cell > 22 ? name : name.slice(0, 3),
        left + cell * (index + 0.5),
        headTop + 5.5 * scale,
        { size: 3.8 * scale, color: "#fff", bold: true, anchor: "middle" },
      ),
    ),
  ];
  weeks.forEach((dates, week) => {
    const y = top + row * week;
    if (hasWeeks)
      parts.push(
        textAt(
          String(weekNumber(month, dates, weekStart)),
          MARGIN + 4 * scale,
          y + 6 * scale,
          { size: 3.2 * scale, color: MUTED, anchor: "middle" },
        ),
      );
    dates.forEach((date, column) => {
      const x = left + cell * column;
      const isSunday = (column + weekStart) % 7 === 0;
      const own = date === undefined ? undefined : notes.get(date);
      const isFree = isSunday || Boolean(own?.holidays.length);
      if (date === undefined || isFree)
        parts.push(
          rectAt(
            x,
            y,
            cell,
            row,
            date === undefined ? FAINT : tint(color, 0.92),
          ),
        );
      if (date === undefined) return;
      parts.push(
        textAt(String(date), x + 2 * scale, y + 7 * scale, {
          size: 6 * scale,
          bold: true,
          color: isFree ? color : INK,
        }),
      );
      const size = 3 * scale;
      const step = size * 1.25;
      let line = y + 11.5 * scale;
      for (const [names, look] of [
        [own?.holidays ?? [], color],
        [own?.events ?? [], INK],
      ] as const)
        for (const name of names) {
          const room = Math.floor((y + row - 1 - line) / step) + 1;
          if (room < 1) return;
          for (const words of wrapText(
            name,
            cell - 3 * scale,
            size,
            Math.min(3, room),
            measure,
          )) {
            parts.push(
              textAt(words, x + 2 * scale, line, { size, color: look }),
            );
            line += step;
          }
        }
    });
  });
  for (let index = 0; index <= 7; index += 1)
    parts.push(
      lineAt(left + cell * index, top, left + cell * index, bottom, "#a8a29e"),
    );
  for (let index = 0; index <= weeks.length; index += 1)
    parts.push(
      lineAt(
        left,
        top + row * index,
        left + cell * 7,
        top + row * index,
        "#a8a29e",
      ),
    );
  if (hasNotes) {
    parts.push(
      textAt("Notes", MARGIN, bottom + 7 * scale, {
        size: 4 * scale,
        color,
        bold: true,
      }),
    );
    for (let index = 1; index <= 3; index += 1)
      parts.push(
        lineAt(
          MARGIN,
          bottom + (7 + index * 8) * scale,
          width - MARGIN,
          bottom + (7 + index * 8) * scale,
        ),
      );
  }
  return makeSheet(parts.filter(Boolean) as string[], width, height);
};

/** Draws twelve months on one page, with a list of the holidays if there is room. */
const drawYear = (
  calendar: Calendar,
  events: readonly OwnDate[],
  measure: Measure,
): Drawing => {
  const { color, weekStart } = calendar;
  const [width, height] = sheetSize(calendar.paper, calendar.isWide);
  const scale = Math.min(width, height) / 210;
  const months = monthsOf(calendar);
  const columns = calendar.isWide ? 4 : 3;
  const rows = 12 / columns;
  const gap = 6 * scale;
  const listed = months.flatMap((month) =>
    [...notesOf(month, calendar.holidays, events)]
      .sort(([a], [b]) => a - b)
      .map(
        ([date, { holidays, events: own }]) =>
          `${date} ${MONTH_NAMES[Number(month.slice(5)) - 1].slice(0, 3)}  ${[...holidays, ...own].join(", ")}`,
      ),
  );
  const listColumns = calendar.isWide ? 5 : 4;
  const listStep = 3.7 * scale;
  const mostLines = calendar.isWide ? 10 : 14;
  const listLines = Math.min(mostLines, Math.ceil(listed.length / listColumns));
  const listHeight = listLines ? listLines * listStep + 5 * scale : 0;
  const top = MARGIN + 15 * scale;
  const cellWidth = (width - 2 * MARGIN - gap * (columns - 1)) / columns;
  const cellHeight =
    (height - MARGIN - listHeight - top - gap * (rows - 1)) / rows;
  const [first, last] = [months[0].slice(0, 4), months[11].slice(0, 4)];
  const years = first === last ? first : `${first}–${last}`;
  const parts: string[] = [
    textAt(
      fitText(
        [calendar.title.trim(), years].filter(Boolean).join("  "),
        width - 2 * MARGIN,
        10 * scale,
        measure,
        true,
      ),
      width / 2,
      MARGIN + 8 * scale,
      { size: 10 * scale, color, bold: true, anchor: "middle" },
    ),
  ];
  months.forEach((month, index) => {
    const x = MARGIN + (index % columns) * (cellWidth + gap);
    const y = top + Math.floor(index / columns) * (cellHeight + gap);
    const [year, number] = month.split("-").map(Number);
    const notes = notesOf(month, calendar.holidays, events);
    const lead = calendar.hasWeeks ? cellWidth / 8 : 0;
    const step = (cellWidth - lead) / 7;
    const line = cellHeight / 8;
    const size = Math.min(line * 0.68, step * 0.5);
    parts.push(
      textAt(
        first === last
          ? MONTH_NAMES[number - 1]
          : `${MONTH_NAMES[number - 1]} ${year}`,
        x,
        y + line * 0.75,
        { size: size * 1.25, color, bold: true },
      ),
      ...weekdayNames(weekStart).map((name, column) =>
        textAt(
          name.slice(0, 2),
          x + lead + step * (column + 0.5),
          y + line * 1.8,
          {
            size: size * 0.8,
            color: MUTED,
            anchor: "middle",
          },
        ),
      ),
      lineAt(
        x,
        y + line * 2.1,
        x + cellWidth,
        y + line * 2.1,
        tint(color, 0.5),
      ),
    );
    weeksOf(month, weekStart).forEach((dates, week) => {
      const base = y + line * (2.95 + week);
      if (calendar.hasWeeks)
        parts.push(
          textAt(
            String(weekNumber(month, dates, weekStart)),
            x + lead * 0.4,
            base,
            { size: size * 0.7, color: MUTED, anchor: "middle" },
          ),
        );
      dates.forEach((date, column) => {
        if (date === undefined) return;
        const center = x + lead + step * (column + 0.5);
        const own = notes.get(date);
        const isSunday = (column + weekStart) % 7 === 0;
        if (own)
          parts.push(
            `<circle cx="${center.toFixed(2)}" cy="${(base - size * 0.36).toFixed(2)}" r="${(Math.min(line, step) * 0.46).toFixed(2)}" fill="${own.holidays.length ? tint(color, 0.8) : "none"}" stroke="${color}" stroke-width="${own.holidays.length ? 0 : 0.25}"/>`,
          );
        parts.push(
          textAt(String(date), center, base, {
            size,
            anchor: "middle",
            color: isSunday || own?.holidays.length ? color : INK,
            bold: Boolean(own),
          }),
        );
      });
    });
  });
  const listWidth = (width - 2 * MARGIN) / listColumns;
  const shown = listed.slice(0, listLines * listColumns);
  shown.forEach((words, index) => {
    const isLast = index === shown.length - 1 && listed.length > shown.length;
    parts.push(
      textAt(
        isLast
          ? `and ${listed.length - shown.length + 1} more`
          : fitText(words, listWidth - 2, 2.7 * scale, measure),
        MARGIN + Math.floor(index / listLines) * listWidth,
        height -
          MARGIN -
          listHeight +
          5 * scale +
          (index % listLines) * listStep +
          2.5 * scale,
        { size: 2.7 * scale, color: MUTED },
      ),
    );
  });
  return makeSheet(parts, width, height);
};

/** Draws all pages of a calendar. */
export const drawCalendar = (
  calendar: Calendar,
  measure: Measure,
): { sheets: Drawing[]; names: string[] } => {
  const { events } = readEvents(calendar.events, calendar.isMonthFirst);
  if (calendar.layout === "year")
    return { sheets: [drawYear(calendar, events, measure)], names: [""] };
  const months = monthsOf(calendar);
  return {
    sheets: months.map((month) => drawMonth(calendar, month, events, measure)),
    names: months.map(
      (month) =>
        `${MONTH_NAMES[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`,
    ),
  };
};

/** Finds lines that can't be read and years without festivals. */
export const checkCalendar = (calendar: Calendar): Check[] => {
  const { wrong } = readEvents(calendar.events, calendar.isMonthFirst);
  const { holidays, isMonthFirst } = calendar;
  const years = new Set(monthsOf(calendar).map((month) => month.slice(0, 4)));
  const hasFestivals = holidays === "gazetted" || holidays === "all";
  const others = [...years].filter((year) => Number(year) !== HOLIDAY_YEAR);
  const unknown = isRegion(holidays)
    ? [...years].filter((year) => !isYearKnown(holidays, Number(year)))
    : [];
  return [
    ...(wrong.length
      ? [
          {
            level: "missing" as const,
            text: `Not a date: ${wrong.slice(0, 3).join("; ")}${wrong.length > 3 ? ` and ${wrong.length - 3} more` : ""}. Write ${isMonthFirst ? "02/14 or Feb 14" : "14/02 or 14 Feb"}, then the text.`,
          },
        ]
      : []),
    ...(hasFestivals && others.length
      ? [
          {
            level: "advice" as const,
            text: `Festival dates are here for ${HOLIDAY_YEAR} only. ${others.join(" and ")} shows the three national days. Add your festivals below.`,
          },
        ]
      : []),
    ...(unknown.length
      ? [
          {
            level: "advice" as const,
            text: `These holidays aren't known yet for ${unknown.join(" and ")}. Add them below as your own dates.`,
          },
        ]
      : []),
  ];
};
