import {
  addMonths,
  daysInMonth,
  MONTH_NAMES,
  parseDay,
  toIsoDate,
  type DayNumber,
} from "@/lib/dates";
import { weekdayOf, WEEKDAYS } from "@/tools/time/_kit/calendar";

import {
  FAINT,
  fitText,
  INK,
  lineAt,
  MUTED,
  rectAt,
  textAt,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import { longDay } from "../_kit/letter";
import {
  isSheetPaper,
  makeSheet,
  readColor,
  sheetSize,
  tint,
  type SheetPaper,
} from "../_kit/sheet";
import { fields, text, whole } from "../_kit/work";

export const KINDS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "habits", label: "Habits" },
  { value: "meals", label: "Meals" },
  { value: "tasks", label: "To-do list" },
] as const;
export const MOST_PAGES = 31;
export const MOST_HABITS = 20;

export type Planner = {
  kind: (typeof KINDS)[number]["value"];
  paper: SheetPaper;
  color: string;
  title: string;
  isDated: boolean;
  start: string;
  pages: number;
  /** First and last hour of the day plan. */
  from: number;
  to: number;
  weekStart: 0 | 1;
  /** One habit on each line. */
  habits: string;
};

/** Returns the example shown at first. */
export const examplePlanner = (today: DayNumber): Planner => ({
  kind: "week",
  paper: "a4",
  color: "#1d4ed8",
  title: "",
  isDated: true,
  start: toIsoDate(today),
  pages: 4,
  from: 7,
  to: 21,
  weekStart: 1,
  habits:
    "Drink 8 glasses of water\nWalk 30 minutes\nRead 10 pages\nStudy before 9 pm\nNo phone in bed",
});

/** Reads a saved planner field by field. */
export const restorePlanner = (saved: unknown): Planner | undefined => {
  const from = fields(saved);
  if (!("habits" in from) || !("isDated" in from)) return undefined;
  const first = whole(from.from, 0, 22, 7);
  return {
    kind: KINDS.find(({ value }) => value === from.kind)?.value ?? "week",
    paper: isSheetPaper(from.paper) ? from.paper : "a4",
    color: readColor(from.color, "#1d4ed8"),
    title: text(from.title),
    isDated: from.isDated === true,
    start: text(from.start, 10),
    pages: whole(from.pages, 1, MOST_PAGES, 1),
    from: first,
    to: whole(from.to, first + 1, 24, Math.max(first + 1, 21)),
    weekStart: from.weekStart === 0 ? 0 : 1,
    habits: text(from.habits, 5000),
  };
};

const MARGIN = 10;

type Page = {
  width: number;
  height: number;
  scale: number;
  color: string;
  measure: Measure;
};

/** Writes the head of a page: the title at the left and the date at the right. */
const head = (page: Page, title: string, date: string): string[] => {
  const { width, scale, color, measure } = page;
  const room = width - 2 * MARGIN;
  const right = fitText(date, room * 0.55, 4.5 * scale, measure);
  return [
    textAt(
      fitText(
        title,
        room - measure(right, 4.5 * scale) - 6,
        8 * scale,
        measure,
        true,
      ),
      MARGIN,
      MARGIN + 7 * scale,
      { size: 8 * scale, color, bold: true },
    ),
    textAt(right, width - MARGIN, MARGIN + 7 * scale, {
      size: 4.5 * scale,
      color: MUTED,
      anchor: "end",
    }),
    lineAt(
      MARGIN,
      MARGIN + 10 * scale,
      width - MARGIN,
      MARGIN + 10 * scale,
      color,
      'stroke-width="0.5"',
    ),
  ];
};

/** Draws a box with a heading and lines to write on, with squares to tick if wanted. */
const box = (
  { scale, color, measure }: Page,
  title: string,
  [x, y, width, height]: readonly [number, number, number, number],
  { hasTicks = false, step = 8, note = "" } = {},
): string[] => {
  const parts = [
    rectAt(x, y, width, 7 * scale, tint(color, 0.88)),
    textAt(
      fitText(
        title,
        width - 4 - (note ? measure(note, 3.4 * scale) + 3 : 0),
        4 * scale,
        measure,
        true,
      ),
      x + 2,
      y + 5 * scale,
      { size: 4 * scale, color, bold: true },
    ),
    textAt(note, x + width - 2, y + 5 * scale, {
      size: 3.4 * scale,
      color: MUTED,
      anchor: "end",
    }),
  ];
  for (
    let line = y + (7 + step) * scale;
    line <= y + height + 0.01;
    line += step * scale
  ) {
    parts.push(lineAt(x, line, x + width, line));
    if (hasTicks)
      parts.push(
        rectAt(
          x + 0.8,
          line - 5.2 * scale,
          3.6 * scale,
          3.6 * scale,
          "none",
          'stroke="#78716c" stroke-width="0.25"',
        ),
      );
  }
  return parts;
};

/** Writes an hour such as "7:00". */
const hourText = (hour: number): string => `${hour}:00`;

/** Draws the plan of one day. */
const drawDay = (
  page: Page,
  planner: Planner,
  day: DayNumber | undefined,
): string[] => {
  const { width, height, scale } = page;
  const top = MARGIN + 15 * scale;
  const bottom = height - MARGIN;
  const middle = MARGIN + (width - 2 * MARGIN) * 0.52;
  const hours = planner.to - planner.from;
  const step = (bottom - top) / hours;
  const right = middle + 6 * scale;
  const rightWidth = width - MARGIN - right;
  // Room for the heading and exactly three lines.
  const first = (7 + 3 * 9) * scale;
  const list = top + first + 7 * scale;
  const rest = bottom - list;
  return [
    ...head(
      page,
      planner.title.trim() ||
        (day === undefined ? "Day plan" : WEEKDAYS[weekdayOf(day)]),
      day === undefined ? "Date: ____________" : longDay(day),
    ),
    ...Array.from({ length: hours }, (_, index) => {
      const y = top + step * index;
      return [
        textAt(
          hourText(planner.from + index),
          MARGIN,
          y + Math.min(step * 0.7, 5 * scale),
          { size: Math.min(3.6 * scale, step * 0.6), color: MUTED },
        ),
        lineAt(MARGIN, y, middle, y),
        lineAt(
          MARGIN + 13 * scale,
          y + step / 2,
          middle,
          y + step / 2,
          "#e7e5e4",
          'stroke-dasharray="1 1"',
        ),
      ].join("");
    }),
    lineAt(MARGIN, bottom, middle, bottom),
    lineAt(MARGIN + 13 * scale, top, MARGIN + 13 * scale, bottom),
    ...box(page, "Most important", [right, top, rightWidth, first], {
      hasTicks: true,
      step: 9,
    }),
    ...box(page, "To do", [right, list, rightWidth, rest * 0.56], {
      hasTicks: true,
    }),
    ...box(page, "Notes", [right, list + rest * 0.6, rightWidth, rest * 0.4]),
  ];
};

/** Draws the plan of a week: seven days and a box for notes. */
const drawWeek = (
  page: Page,
  planner: Planner,
  first: DayNumber | undefined,
): string[] => {
  const { width, height, scale } = page;
  const top = MARGIN + 14 * scale;
  const gap = 4 * scale;
  const cellWidth = (width - 2 * MARGIN - gap) / 2;
  const cellHeight = (height - MARGIN - top - 3 * gap) / 4;
  return [
    ...head(
      page,
      planner.title.trim() || "Week plan",
      first === undefined
        ? "Week of: ____________"
        : `${longDay(first)} to ${longDay(first + 6)}`,
    ),
    ...Array.from({ length: 8 }, (_, index) => {
      const name = WEEKDAYS[(index + planner.weekStart) % 7];
      const day = first === undefined ? undefined : first + index;
      return box(
        page,
        index === 7 ? "Notes and next week" : name,
        [
          MARGIN + Math.floor(index / 4) * (cellWidth + gap),
          top + (index % 4) * (cellHeight + gap),
          cellWidth,
          cellHeight,
        ],
        {
          hasTicks: index < 7,
          step: 7.5,
          note:
            index === 7 || day === undefined
              ? ""
              : longDay(day).split(" ").slice(0, 2).join(" "),
        },
      ).join("");
    }),
  ];
};

/** Reads the habits, one on each line. */
export const habitsOf = ({ habits }: Pick<Planner, "habits">): string[] =>
  habits
    .split(/\r\n?|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MOST_HABITS);

/** Draws a month with a square for every habit and day. */
const drawHabits = (
  page: Page,
  planner: Planner,
  day: DayNumber | undefined,
): string[] => {
  const { width, height, scale, color, measure } = page;
  const month = day === undefined ? undefined : toIsoDate(day).slice(0, 7);
  const count = month ? daysInMonth(month) : 31;
  const habits = habitsOf(planner);
  const rows = Math.max(habits.length, 8);
  const names = 58 * scale;
  const top = MARGIN + 24 * scale;
  const cell = (width - 2 * MARGIN - names) / 31;
  const row = Math.min((height - MARGIN - top - 22 * scale) / rows, 13 * scale);
  const left = MARGIN + names;
  const bottom = top + row * rows;
  return [
    ...head(
      page,
      planner.title.trim() || "Habit tracker",
      month
        ? `${MONTH_NAMES[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`
        : "Month: ____________",
    ),
    ...Array.from({ length: count }, (_, index) => {
      const x = left + cell * index;
      const weekday =
        month && day !== undefined
          ? weekdayOf((parseDay(`${month}-01`) ?? 0) + index)
          : undefined;
      return [
        weekday === 0 &&
          rectAt(
            x,
            top - 9 * scale,
            cell,
            row * rows + 9 * scale,
            tint(color, 0.9),
          ),
        weekday !== undefined &&
          textAt(WEEKDAYS[weekday][0], x + cell / 2, top - 5.2 * scale, {
            size: 2.8 * scale,
            color: MUTED,
            anchor: "middle",
          }),
        textAt(String(index + 1), x + cell / 2, top - 1.5 * scale, {
          size: 3.2 * scale,
          bold: true,
          anchor: "middle",
        }),
      ]
        .filter(Boolean)
        .join("");
    }),
    ...Array.from({ length: rows }, (_, index) =>
      textAt(
        fitText(habits[index] ?? "", names - 3, 4 * scale, measure),
        MARGIN,
        top + row * (index + 0.5) + 1.4 * scale,
        { size: 4 * scale },
      ),
    ),
    ...Array.from({ length: rows + 1 }, (_, index) =>
      lineAt(
        MARGIN,
        top + row * index,
        left + cell * count,
        top + row * index,
        "#a8a29e",
      ),
    ),
    ...Array.from({ length: count + 1 }, (_, index) =>
      lineAt(left + cell * index, top, left + cell * index, bottom, "#a8a29e"),
    ),
    ...box(page, "What helped, what got in the way", [
      MARGIN,
      bottom + 6 * scale,
      width - 2 * MARGIN,
      Math.max(0, height - MARGIN - bottom - 6 * scale),
    ]),
  ];
};

/** Draws the meals of a week and a shopping list. */
const drawMeals = (
  page: Page,
  planner: Planner,
  first: DayNumber | undefined,
): string[] => {
  const { width, height, scale, color } = page;
  const meals = ["Breakfast", "Lunch", "Snack", "Dinner"];
  const top = MARGIN + 14 * scale;
  const list = 58 * scale;
  const days = 24 * scale;
  const right = width - MARGIN - list - 5 * scale;
  const cell = (right - MARGIN - days) / meals.length;
  const headRow = 8 * scale;
  const row = (height - MARGIN - top - headRow) / 7;
  return [
    ...head(
      page,
      planner.title.trim() || "Meal plan",
      first === undefined
        ? "Week of: ____________"
        : `${longDay(first)} to ${longDay(first + 6)}`,
    ),
    rectAt(MARGIN, top, right - MARGIN, headRow, tint(color, 0.88)),
    ...meals.map((meal, index) =>
      textAt(meal, MARGIN + days + cell * (index + 0.5), top + 5.5 * scale, {
        size: 4 * scale,
        color,
        bold: true,
        anchor: "middle",
      }),
    ),
    ...Array.from({ length: 7 }, (_, index) => {
      const y = top + headRow + row * index;
      return [
        textAt(
          WEEKDAYS[(index + planner.weekStart) % 7],
          MARGIN + 1,
          y + 6 * scale,
          { size: 3.6 * scale, bold: true },
        ),
        first !== undefined &&
          textAt(
            longDay(first + index)
              .split(" ")
              .slice(0, 2)
              .join(" "),
            MARGIN + 1,
            y + 10.5 * scale,
            { size: 3 * scale, color: MUTED },
          ),
        lineAt(MARGIN, y, right, y, "#a8a29e"),
      ]
        .filter(Boolean)
        .join("");
    }),
    lineAt(MARGIN, height - MARGIN, right, height - MARGIN, "#a8a29e"),
    ...Array.from({ length: meals.length + 1 }, (_, index) =>
      lineAt(
        MARGIN + days + cell * index,
        top,
        MARGIN + days + cell * index,
        height - MARGIN,
        "#a8a29e",
      ),
    ),
    ...box(
      page,
      "Shopping list",
      [width - MARGIN - list, top, list, height - MARGIN - top],
      { hasTicks: true, step: 7.5 },
    ),
  ];
};

/** Draws a list of tasks with a column for the date they are due. */
const drawTasks = (page: Page, planner: Planner): string[] => {
  const { width, height, scale, color } = page;
  const top = MARGIN + 15 * scale;
  const step = 9 * scale;
  const rows = Math.floor((height - MARGIN - top - step) / step);
  const due = width - MARGIN - 30 * scale;
  return [
    ...head(page, planner.title.trim() || "To-do list", "Date: ____________"),
    rectAt(MARGIN, top, width - 2 * MARGIN, step, tint(color, 0.88)),
    textAt("Task", MARGIN + 10 * scale, top + 6 * scale, {
      size: 4 * scale,
      color,
      bold: true,
    }),
    textAt("Due", due + 2, top + 6 * scale, {
      size: 4 * scale,
      color,
      bold: true,
    }),
    ...Array.from({ length: rows }, (_, index) => {
      const y = top + step * (index + 2);
      return (
        (index % 2
          ? rectAt(MARGIN, y - step, width - 2 * MARGIN, step, FAINT)
          : "") +
        rectAt(
          MARGIN + 2 * scale,
          y - 6.7 * scale,
          4.4 * scale,
          4.4 * scale,
          "#fff",
          `stroke="${INK}" stroke-width="0.25"`,
        ) +
        lineAt(MARGIN, y, width - MARGIN, y)
      );
    }),
    lineAt(due, top, due, top + step * (rows + 1)),
  ];
};

/** Finds the first day of each page: every day, week or month from the start. */
export const pageStarts = (planner: Planner): (DayNumber | undefined)[] => {
  const start = planner.isDated ? parseDay(planner.start) : undefined;
  if (planner.kind === "tasks") return [undefined];
  // Pages without a date are all the same, so one is enough to print many times.
  if (start === undefined) return [undefined];
  const week = start - ((weekdayOf(start) - planner.weekStart + 7) % 7);
  const month = parseDay(`${toIsoDate(start).slice(0, 7)}-01`) ?? start;
  return Array.from({ length: planner.pages }, (_, index) => {
    if (planner.kind === "day") return start + index;
    if (planner.kind === "habits") return addMonths(month, index);
    return week + 7 * index;
  });
};

/** Draws all pages of a planner. */
export const drawPlanner = (
  planner: Planner,
  measure: Measure,
): { sheets: Drawing[]; names: string[] } => {
  const isWide = planner.kind === "habits" || planner.kind === "meals";
  const [width, height] = sheetSize(planner.paper, isWide);
  const page: Page = {
    width,
    height,
    scale: Math.min(width, height) / 210,
    color: planner.color,
    measure,
  };
  const starts = pageStarts(planner);
  return {
    sheets: starts.map((day) => {
      const parts = {
        day: () => drawDay(page, planner, day),
        week: () => drawWeek(page, planner, day),
        habits: () => drawHabits(page, planner, day),
        meals: () => drawMeals(page, planner, day),
        tasks: () => drawTasks(page, planner),
      }[planner.kind]();
      return makeSheet(parts, width, height);
    }),
    names: starts.map((day) => {
      if (day === undefined) return "";
      return planner.kind === "habits"
        ? longDay(day).split(" ").slice(1).join(" ")
        : `${planner.kind === "day" ? "" : "from "}${longDay(day)}`;
    }),
  };
};
