import {
  addMonths,
  formatDay,
  MONTH_NAMES,
  parseDay,
  toIsoDate,
  type DayNumber,
} from "@/lib/dates";
import { parseCsv } from "@/tools/data/_table/csv";
import { parseDateLoose } from "@/tools/data/_table/dates";
import { weekdayOf } from "@/tools/time/_kit/calendar";

import {
  COLORS,
  FAINT,
  fitText,
  lineAt,
  makeDrawing,
  MUTED,
  rectAt,
  textAt,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import { fields, list, text, whole } from "../_kit/work";

export type Task = {
  id: string;
  /** A heading groups the tasks under it, up to the next heading. */
  isHeading: boolean;
  name: string;
  /** Working days; 0 makes a milestone. */
  days: number;
  /** Rows that must be finished first, by number, e.g. "2, 3+1". */
  after: string;
  /** Earliest day as YYYY-MM-DD, or blank. */
  start: string;
  owner: string;
  /** Percent done. */
  done: number;
};

export type Scale = "auto" | "days" | "weeks" | "months";

export type Plan = {
  title: string;
  start: string;
  /** Which weekdays are worked, Sunday first. */
  workdays: boolean[];
  /** Days off as typed, one on a line or with commas between. */
  holidays: string;
  tasks: Task[];
  scale: Scale;
  showCritical: boolean;
  showLinks: boolean;
};

export const MOST_TASKS = 150;
export const MOST_DAYS = 999;
/** Longest plan in working days, about ten years. */
const MOST_LENGTH = 3000;

/** Reads the days off; words that are no dates are returned to be pointed out. */
export const readHolidays = (typed: string) => {
  const days = new Set<DayNumber>();
  const unknown: string[] = [];
  for (const part of typed.split(/[\n,;]+/)) {
    if (!part.trim()) continue;
    const day = parseDay(parseDateLoose(part.trim())?.slice(0, 10) ?? "");
    if (day === undefined) unknown.push(part.trim());
    else days.add(day);
  }
  return { days, unknown };
};

type Link = { row: number; lag: number };

/** Reads the rows a task waits for; undefined when something else was typed. */
export const readAfter = (after: string): Link[] | undefined => {
  const links: Link[] = [];
  for (const part of after.split(/[,;]+/)) {
    if (!part.trim()) continue;
    const match = /^\s*(\d{1,3})\s*(?:([+-])\s*(\d{1,3}))?\s*$/.exec(part);
    if (!match) return undefined;
    links.push({
      row: Number(match[1]),
      lag: (match[2] === "-" ? -1 : 1) * Number(match[3] ?? 0),
    });
  }
  return links;
};

/** Rewrites the row numbers a task waits for after rows were moved; a row that is gone is left out. */
const renumber = (after: string, rowNow: (row: number) => number | undefined) =>
  after
    .split(/([,;]+)/)
    .filter((_, index) => index % 2 === 0)
    .flatMap((part) => {
      const match = /^(\s*)(\d{1,3})(.*)$/.exec(part);
      if (!match) return [part];
      const row = rowNow(Number(match[2]));
      return row === undefined ? [] : [`${match[1]}${row}${match[3]}`];
    })
    .join(",")
    .trimStart();

/** Puts tasks in a new order, or leaves some out, and keeps every "after" pointing at the same task. */
export const arrange = (
  before: readonly Task[],
  next: readonly Task[],
): Task[] => {
  const rows = new Map(next.map(({ id }, index) => [id, index + 1]));
  return next.map((task) => ({
    ...task,
    after: renumber(task.after, (row) => {
      const target = before[row - 1];
      return target ? rows.get(target.id) : row;
    }),
  }));
};

export type Bar = {
  task: Task;
  /** Number shown in front of the row. */
  row: number;
  from: DayNumber;
  /** Last day, counted in. */
  to: DayNumber;
  isMilestone: boolean;
  /** Working days it can slip without moving the end. */
  slack: number;
  done: number;
};

export type Schedule = {
  bars: Bar[];
  links: { from: number; to: number }[];
  errors: string[];
  from: DayNumber;
  to: DayNumber;
};

/** Finds the working days of a plan one after another, as far as they are asked for. */
const createCalendar = (
  from: DayNumber,
  workdays: readonly boolean[],
  holidays: ReadonlySet<DayNumber>,
) => {
  const known: DayNumber[] = [];
  let next = from;
  /** Adds the next working day to the list. */
  const extend = () => {
    while (!workdays[weekdayOf(next)] || holidays.has(next)) next += 1;
    known.push(next);
    next += 1;
  };
  return {
    /** Returns the working day with this number, counted from 0. */
    dayAt: (index: number): DayNumber => {
      while (known.length <= index) extend();
      return known[index];
    },
    /** Returns the number of the first working day on or after a date. */
    indexOf: (day: DayNumber): number => {
      while (!known.length || known[known.length - 1] < day) extend();
      return known.findIndex((entry) => entry >= day);
    },
  };
};

/** Works out when every task runs, and which ones decide the end of the plan. */
export const schedulePlan = (plan: Plan): Schedule => {
  const errors: string[] = [];
  const nothing: Schedule = { bars: [], links: [], errors, from: 0, to: 0 };
  const begin = parseDay(plan.start);
  if (begin === undefined) {
    errors.push("Choose the first day of the plan.");
    return nothing;
  }
  if (!plan.workdays.some(Boolean)) {
    errors.push("Choose at least one working day of the week.");
    return nothing;
  }
  const { tasks } = plan;
  const links = tasks.map((task, index) => {
    if (task.isHeading) return [];
    const read = readAfter(task.after);
    if (!read) {
      errors.push(
        `Row ${index + 1}: write the rows to wait for as numbers, such as 2 or 2, 3.`,
      );
      return [];
    }
    return read.filter(({ row }) => {
      const target = tasks[row - 1];
      const wrong = !target
        ? `there is no row ${row}`
        : target.isHeading
          ? `row ${row} is a heading. Use a task`
          : row === index + 1
            ? "a task can't wait for itself"
            : "";
      if (wrong) errors.push(`Row ${index + 1}: ${wrong}.`);
      return !wrong;
    });
  });

  // Tasks are taken once everything they wait for has been taken.
  const order: number[] = [];
  const taken = new Set<number>();
  for (let found = true; found;) {
    found = false;
    tasks.forEach((_, index) => {
      if (taken.has(index)) return;
      if (links[index].some(({ row }) => !taken.has(row - 1))) return;
      taken.add(index);
      order.push(index);
      found = true;
    });
  }
  if (order.length < tasks.length) {
    const stuck = tasks.flatMap((_, index) =>
      taken.has(index) ? [] : [index + 1],
    );
    errors.push(
      `Rows ${stuck.join(", ")} wait for each other in a circle, or for a row that does.`,
    );
    return nothing;
  }

  const fixed = tasks.map((task) =>
    task.isHeading ? undefined : parseDay(task.start),
  );
  // Ten years around the plan is more than enough, and keeps a mistyped year from filling the page.
  const isFar = fixed.some(
    (day) => day !== undefined && Math.abs(day - begin) > 3660,
  );
  if (isFar) {
    errors.push(
      "A start date is more than ten years away from the first day. Check the year.",
    );
    return nothing;
  }
  const first = Math.min(begin, ...fixed.filter((day) => day !== undefined));
  const calendar = createCalendar(
    first,
    plan.workdays,
    readHolidays(plan.holidays).days,
  );
  const beginIndex = calendar.indexOf(begin);
  const early = tasks.map(() => 0);
  const finish = tasks.map(() => 0);
  for (const index of order) {
    const day = fixed[index];
    const waits = links[index].map(({ row, lag }) => finish[row - 1] + lag);
    early[index] = Math.max(
      0,
      ...waits,
      ...(day !== undefined
        ? [calendar.indexOf(day)]
        : waits.length
          ? []
          : [beginIndex]),
    );
    finish[index] =
      early[index] + (tasks[index].isHeading ? 0 : tasks[index].days);
  }
  const real = order.filter((index) => !tasks[index].isHeading);
  const end = Math.max(0, ...real.map((index) => finish[index]));
  if (end > MOST_LENGTH) {
    errors.push("This plan runs for more than ten years. Check the days.");
    return nothing;
  }
  const late = tasks.map(() => end);
  for (const index of order.toReversed())
    for (const { row, lag } of links[index])
      late[row - 1] = Math.min(
        late[row - 1],
        late[index] - tasks[index].days - lag,
      );

  const bars = tasks.map((task, index): Bar => {
    const isMilestone = !task.isHeading && task.days === 0;
    const day = fixed[index];
    const earliest = day === undefined ? 0 : calendar.indexOf(day);
    // A milestone after other work falls on the day that work ends, not on the next morning, but never before its own date.
    const startIndex =
      isMilestone && links[index].length && early[index] > earliest
        ? early[index] - 1
        : early[index];
    return {
      task,
      row: index + 1,
      from: calendar.dayAt(startIndex),
      to: calendar.dayAt(
        isMilestone ? startIndex : Math.max(0, finish[index] - 1),
      ),
      isMilestone,
      slack: late[index] - finish[index],
      done: task.done,
    };
  });
  // A heading spans the tasks under it.
  bars.forEach((bar, index) => {
    if (!bar.task.isHeading) return;
    const next = bars.findIndex(
      ({ task }, other) => other > index && task.isHeading,
    );
    const inside = bars.slice(index + 1, next < 0 ? undefined : next);
    const days = inside.reduce((sum, { task }) => sum + task.days, 0);
    bar.from = inside.length
      ? Math.min(...inside.map(({ from }) => from))
      : calendar.dayAt(beginIndex);
    bar.to = inside.length ? Math.max(...inside.map(({ to }) => to)) : bar.from;
    bar.done = days
      ? Math.round(
          inside.reduce((sum, { task }) => sum + task.days * task.done, 0) /
            days,
        )
      : 0;
  });
  const shown = bars.filter(
    ({ task }, index) =>
      !task.isHeading || (bars[index + 1] && !bars[index + 1].task.isHeading),
  );
  return {
    bars,
    links: links.flatMap((entries, to) =>
      entries.map(({ row }) => ({ from: row - 1, to })),
    ),
    errors,
    from: shown.length ? Math.min(...shown.map(({ from }) => from)) : begin,
    to: shown.length ? Math.max(...shown.map(({ to }) => to)) : begin,
  };
};

const HEADINGS = {
  name: /^(task|activity|name|description|work|step)/i,
  days: /^(days|duration|length)/i,
  after: /^(after|predecessor|depends|waits)/i,
  start: /^(start|begin|from)/i,
  owner: /^(owner|who|assigned|resource|person|responsible)/i,
  done: /(done|complete|progress|%)/i,
} as const;
type Column = keyof typeof HEADINGS;

/** Reads tasks pasted from a spreadsheet: with headings in any order, or as name, days, after, start, owner. */
export const readTasks = (pasted: string): Omit<Task, "id">[] => {
  const rows = parseCsv(pasted.replace(/^\s*\n/, ""))
    .rows.map((row) => row.map((cell) => cell.trim()))
    .filter((row) => row.some(Boolean));
  if (!rows.length) return [];
  const columns: Partial<Record<Column, number>> = {};
  for (const [id, pattern] of Object.entries(HEADINGS) as [Column, RegExp][]) {
    const index = rows[0].findIndex(
      (cell, column) =>
        pattern.test(cell) && !Object.values(columns).includes(column),
    );
    if (index >= 0) columns[id] = index;
  }
  // One word could be the name of a task, so two headings have to be there.
  const hasHeadings =
    columns.name !== undefined && Object.keys(columns).length > 1;
  const used = hasHeadings
    ? columns
    : { name: 0, days: 1, after: 2, start: 3, owner: 4, done: 5 };
  return rows.slice(hasHeadings ? 1 : 0, MOST_TASKS + 1).map((row) => {
    /** Returns the cell of a column. */
    const cell = (id: Column) => row[used[id] ?? -1] ?? "";
    const days = Number.parseFloat(cell("days"));
    const done = Number.parseFloat(cell("done"));
    return {
      isHeading: false,
      name: cell("name").slice(0, 200),
      days: Number.isFinite(days)
        ? Math.min(MOST_DAYS, Math.max(0, Math.ceil(days)))
        : 1,
      after: cell("after").slice(0, 60),
      start: parseDateLoose(cell("start"))?.slice(0, 10) ?? "",
      owner: cell("owner").slice(0, 80),
      done: Number.isFinite(done)
        ? Math.min(100, Math.max(0, Math.round(done)))
        : 0,
    };
  });
};

/** Writes the plan as rows for a spreadsheet. */
export const planRows = ({ bars }: Schedule): string[][] => [
  [
    "Row",
    "Task",
    "Days",
    "After",
    "Start",
    "Finish",
    "Owner",
    "Done %",
    "Can slip by",
  ],
  ...bars.map(({ task, row, from, to, slack, done }) => [
    String(row),
    task.name,
    task.isHeading ? "" : String(task.days),
    task.isHeading ? "" : task.after,
    toIsoDate(from),
    toIsoDate(to),
    task.owner,
    String(done),
    task.isHeading ? "" : String(slack),
  ]),
];

const EDGE = 24;
const ROW = 28;
const HEAD = 44;
const BAR = 16;
const RED = "#dc2626";
/** Pixels for one day in each scale. */
const DAY_WIDTH = { days: 26, weeks: 9, months: 3 } as const;

/** Picks a scale that keeps the picture readable. */
export const scaleFor = (scale: Scale, days: number): Exclude<Scale, "auto"> =>
  scale !== "auto"
    ? scale
    : days <= 45
      ? "days"
      : days <= 200
        ? "weeks"
        : "months";

/** Draws the plan: the list on the left, bars on a time line on the right. */
export const drawPlan = (
  plan: Plan,
  schedule: Schedule,
  measure: Measure,
): Drawing => {
  const { bars, links } = schedule;
  const scale = scaleFor(plan.scale, schedule.to - schedule.from + 1);
  const perDay = DAY_WIDTH[scale];
  // Begin on a Monday, or on the first of a month, so the headings above the bars are whole.
  const date = new Date(schedule.from * 86_400_000);
  const left =
    scale === "months"
      ? Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / 86_400_000
      : schedule.from - ((weekdayOf(schedule.from) + 6) % 7);
  // Some days are kept free at the end for the names of milestones.
  const length = Math.max(
    schedule.to - left + 1 + Math.ceil(24 / perDay),
    Math.ceil(300 / perDay),
  );
  const hasOwner = bars.some(({ task }) => task.owner.trim());
  const nameWidth = Math.min(
    300,
    Math.max(
      140,
      ...bars.map(({ task }) => measure(task.name, 12, task.isHeading) + 20),
    ),
  );
  const ownerWidth = hasOwner ? 90 : 0;
  const dateX = EDGE + 30 + nameWidth + ownerWidth;
  const chartX = dateX + 104;
  const chartWidth = length * perDay;
  const width = chartX + chartWidth + EDGE;
  const top = EDGE + 36 + HEAD;
  const bottom = top + bars.length * ROW;
  /** Returns where a day begins on the time line. */
  const xOf = (day: DayNumber) => chartX + (day - left) * perDay;
  /** Writes a day without the year. */
  const short = (day: DayNumber) => formatDay(day).replace(/ \d+$/, "");
  const parts: string[] = [
    textAt(
      fitText(
        plan.title.trim() || "Project plan",
        width - 300,
        20,
        measure,
        true,
      ),
      EDGE,
      EDGE + 18,
      { size: 20, bold: true },
    ),
    textAt(
      `${formatDay(schedule.from)} to ${formatDay(schedule.to)}`,
      width - EDGE,
      EDGE + 16,
      { size: 13, color: MUTED, anchor: "end" },
    ),
    rectAt(EDGE, top - HEAD, width - 2 * EDGE, HEAD, FAINT),
    textAt("#", EDGE + 6, top - 10, { bold: true }),
    textAt("Task", EDGE + 30, top - 10, { bold: true }),
    hasOwner
      ? textAt("Owner", EDGE + 30 + nameWidth, top - 10, { bold: true })
      : "",
    textAt("Dates", dateX, top - 10, { bold: true }),
  ];
  const holidays = readHolidays(plan.holidays).days;
  if (scale === "days")
    for (let index = 0; index < length; index += 1) {
      const day = left + index;
      if (!plan.workdays[weekdayOf(day)] || holidays.has(day))
        parts.push(rectAt(xOf(day), top, perDay, bottom - top, FAINT));
      parts.push(
        textAt(
          String(new Date(day * 86_400_000).getUTCDate()),
          xOf(day) + perDay / 2,
          top - 8,
          { size: 11, color: MUTED, anchor: "middle" },
        ),
      );
    }
  if (scale === "weeks")
    for (let day = left; day < left + length; day += 7)
      parts.push(
        lineAt(xOf(day), top - 20, xOf(day), bottom),
        day + 5 < left + length
          ? textAt(
              String(new Date(day * 86_400_000).getUTCDate()),
              xOf(day) + 4,
              top - 8,
              { size: 11, color: MUTED },
            )
          : "",
      );
  let month =
    Date.UTC(
      new Date(left * 86_400_000).getUTCFullYear(),
      new Date(left * 86_400_000).getUTCMonth(),
      1,
    ) / 86_400_000;
  while (month < left + length) {
    const next = addMonths(month, 1);
    const from = Math.max(month, left);
    const room = (Math.min(next, left + length) - from) * perDay - 8;
    const when = new Date(month * 86_400_000);
    const label = `${MONTH_NAMES[when.getUTCMonth()].slice(0, 3)} ${when.getUTCFullYear()}`;
    parts.push(
      lineAt(
        xOf(from),
        top - HEAD,
        xOf(from),
        scale === "months" ? bottom : top - 22,
      ),
      measure(label, 12, true) <= room
        ? textAt(label, xOf(from) + 5, top - 28, { bold: true })
        : "",
    );
    month = next;
  }

  bars.forEach((bar, index) => {
    const y = top + index * ROW;
    const middle = y + ROW / 2;
    const { task, from, to } = bar;
    const bold = task.isHeading;
    parts.push(
      lineAt(EDGE, y + ROW, width - EDGE, y + ROW, "#ebe9e7"),
      textAt(String(bar.row), EDGE + 6, middle + 4, { size: 11, color: MUTED }),
      textAt(
        fitText(task.name || "Task", nameWidth - 12, 12, measure, bold),
        EDGE + 30,
        middle + 4,
        { bold },
      ),
      textAt(
        fitText(task.owner, ownerWidth - 8, 11, measure),
        EDGE + 30 + nameWidth,
        middle + 4,
        { size: 11, color: MUTED },
      ),
      textAt(
        from === to ? short(from) : `${short(from)} – ${short(to)}`,
        dateX,
        middle + 4,
        { size: 11, color: MUTED },
      ),
    );
    const isCritical = plan.showCritical && !bold && bar.slack <= 0;
    const x = xOf(from);
    const size = (to - from + 1) * perDay;
    if (bold) {
      if (schedule.bars[index + 1] && !schedule.bars[index + 1].task.isHeading)
        parts.push(rectAt(x, middle - 3, size, 6, "#44403c", 'rx="2"'));
      return;
    }
    if (bar.isMilestone) {
      const center = x + perDay;
      parts.push(
        `<path d="M${center} ${middle - 8}l8 8l-8 8l-8 -8z" fill="${isCritical ? RED : "#7c3aed"}"/>`,
      );
      return;
    }
    const { fill, line } = isCritical
      ? { fill: "#fee2e2", line: RED }
      : COLORS[1];
    const barTop = middle - BAR / 2;
    parts.push(
      rectAt(x, barTop, size, BAR, fill, `stroke="${line}" rx="3"`),
      bar.done
        ? rectAt(
            x,
            barTop,
            (size * bar.done) / 100,
            BAR,
            line,
            'rx="3" fill-opacity="0.65"',
          )
        : "",
    );
  });

  if (plan.showLinks)
    for (const { from, to } of links) {
      const [source, target] = [bars[from], bars[to]];
      const startX = source.isMilestone
        ? xOf(source.from) + perDay + 8
        : xOf(source.to + 1);
      const endX = target.isMilestone
        ? xOf(target.from) + perDay
        : xOf(target.from) + Math.min(6, perDay / 2);
      const startY = top + from * ROW + ROW / 2;
      const isDown = to > from;
      const targetY = top + to * ROW + ROW / 2 + (isDown ? -BAR / 2 : BAR / 2);
      const color =
        plan.showCritical && source.slack <= 0 && target.slack <= 0
          ? RED
          : "#78716c";
      const tip = isDown ? -5 : 5;
      // Out to the right, along the edge of the row, then into the next bar from above or below.
      const lane = top + from * ROW + (isDown ? ROW : 0);
      const out = Math.max(startX + 5, startX);
      parts.push(
        endX >= out
          ? `<path d="M${startX} ${startY}H${endX}V${targetY}" stroke="${color}" fill="none"/>`
          : `<path d="M${startX} ${startY}H${out}V${lane}H${endX}V${targetY}" stroke="${color}" fill="none"/>`,
        `<path d="M${endX} ${targetY}l-3.5 ${tip}h7z" fill="${color}"/>`,
      );
    }
  return makeDrawing(parts, width, bottom + EDGE);
};

/** Makes a task with some fields set. */
export const newTask = (id: string, patch: Partial<Task> = {}): Task => ({
  id,
  isHeading: false,
  name: "",
  days: 1,
  after: "",
  start: "",
  owner: "",
  done: 0,
  ...patch,
});

/** An office move that begins today or on the next working day. */
export const examplePlan = (today: DayNumber): Plan => ({
  title: "Office move",
  start: toIsoDate(today),
  workdays: [false, true, true, true, true, true, false],
  holidays: "",
  tasks: [
    newTask("1", { isHeading: true, name: "Prepare" }),
    newTask("2", {
      name: "Measure the new office",
      days: 2,
      owner: "Asha",
      done: 100,
    }),
    newTask("3", {
      name: "Get quotes from movers",
      days: 4,
      owner: "Bilal",
      done: 50,
    }),
    newTask("4", {
      name: "Order desks and cables",
      days: 5,
      after: "2",
      owner: "Asha",
    }),
    newTask("5", { isHeading: true, name: "Move" }),
    newTask("6", {
      name: "Set up internet",
      days: 3,
      after: "4",
      owner: "Charu",
    }),
    newTask("7", { name: "Pack", days: 3, after: "3", owner: "Everyone" }),
    newTask("8", {
      name: "Moving day",
      days: 1,
      after: "6, 7",
      owner: "Bilal",
    }),
    newTask("9", { name: "Open for clients", days: 0, after: "8" }),
  ],
  scale: "auto",
  showCritical: true,
  showLinks: true,
});

/** Rebuilds a plan from saved data; undefined when it isn't one. */
export const restorePlan = (saved: unknown): Plan | undefined => {
  const data = fields(saved);
  if (!Array.isArray(data.tasks) || !Array.isArray(data.workdays))
    return undefined;
  /** Reads a date or leaves it blank. */
  const date = (value: unknown) =>
    parseDay(text(value, 10)) === undefined ? "" : text(value, 10);
  const { workdays } = data;
  return {
    title: text(data.title),
    start: date(data.start),
    workdays: Array.from({ length: 7 }, (_, day) => workdays[day] === true),
    holidays: text(data.holidays, 5000),
    // Numbered again, because every id has to be there once.
    tasks: list(data.tasks, MOST_TASKS, (entry) => fields(entry)).map(
      (task, index) =>
        newTask(String(index + 1), {
          isHeading: task.isHeading === true,
          name: text(task.name),
          days: whole(task.days, 0, MOST_DAYS, 1),
          after: text(task.after, 60),
          start: date(task.start),
          owner: text(task.owner, 80),
          done: whole(task.done, 0, 100, 0),
        }),
    ),
    scale:
      (["days", "weeks", "months"] as const).find(
        (scale) => scale === data.scale,
      ) ?? "auto",
    showCritical: data.showCritical !== false,
    showLinks: data.showLinks !== false,
  };
};
