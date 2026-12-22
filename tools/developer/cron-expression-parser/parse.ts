import { failure, success, type Result } from "../_kit/result";

export type FieldName =
  "second" | "minute" | "hour" | "day" | "month" | "weekday";

/** Rules about a day that a plain list of numbers can't express. */
export type SpecialDay =
  | { type: "last" }
  | { type: "nearest-weekday"; day: number }
  | { type: "last-weekday"; weekday: number }
  | { type: "nth-weekday"; weekday: number; nth: number };

export type CronField = {
  raw: string;
  values: number[];
  /** Starts with * (or ?), which decides how the two day fields work together. */
  star: boolean;
  /** Every possible value is allowed. */
  all: boolean;
  special: SpecialDay[];
};

export type Cron = Record<FieldName, CronField> & {
  /** Has a field for seconds, which ordinary cron doesn't. */
  hasSeconds: boolean;
  notes: string[];
};

const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const WEEKDAYS = "sun mon tue wed thu fri sat".split(" ");

export const FIELDS: Record<
  FieldName,
  { label: string; min: number; max: number; names?: string[] }
> = {
  second: { label: "Second", min: 0, max: 59 },
  minute: { label: "Minute", min: 0, max: 59 },
  hour: { label: "Hour", min: 0, max: 23 },
  day: { label: "Day of the month", min: 1, max: 31 },
  month: { label: "Month", min: 1, max: 12, names: MONTHS },
  // 7 is Sunday as well.
  weekday: { label: "Day of the week", min: 0, max: 7, names: WEEKDAYS },
};

const ALIASES: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

/** Reads one number or name, such as 5, MON or JAN. */
const readValue = (name: FieldName, text: string): number | undefined => {
  if (/^\d{1,4}$/.test(text)) return Number(text);
  const { names, min } = FIELDS[name];
  const index = names?.indexOf(text.toLowerCase()) ?? -1;
  return index < 0 ? undefined : index + min;
};

/** Reads L, 15W, 5L and 1#2, which some schedulers add to the day fields. */
const readSpecial = (name: FieldName, part: string): SpecialDay | undefined => {
  if (name === "day") {
    if (/^L$/i.test(part)) return { type: "last" };
    const near = /^(\d{1,2})W$/i.exec(part);
    const day = Number(near?.[1]);
    return day >= 1 && day <= 31 ? { type: "nearest-weekday", day } : undefined;
  }
  if (name !== "weekday") return undefined;
  const found = /^(\d|[a-z]{3})(?:L|#([1-5]))$/i.exec(part);
  const weekday = found ? readValue(name, found[1]) : undefined;
  if (!found || weekday === undefined || weekday > 7) return undefined;
  return found[2]
    ? { type: "nth-weekday", weekday: weekday % 7, nth: Number(found[2]) }
    : { type: "last-weekday", weekday: weekday % 7 };
};

/** Reads one field into the values it allows. */
const readField = (name: FieldName, raw: string): Result<CronField> => {
  const { label, min, max } = FIELDS[name];
  const values = new Set<number>();
  const special: SpecialDay[] = [];
  /** Builds an error that names the field. */
  const fail = (message: string) => failure(`${label}: ${message}`);

  for (const part of raw.split(",")) {
    if (!part) return fail("there is a comma with nothing beside it.");
    if (/^H(\W|$)/i.test(part))
      return fail(
        "H is a Jenkins feature that picks a time for you. Replace it with a number to see run times.",
      );
    const rule = readSpecial(name, part);
    if (rule) {
      special.push(rule);
      continue;
    }
    const [range, step, ...rest] = part.split("/");
    if (rest.length || (step !== undefined && !/^\d{1,4}$/.test(step)))
      return fail(`"${part}" isn't a valid step. Write it like */15.`);
    if (step !== undefined && !Number(step)) return fail("a step can't be 0.");
    let from = min;
    let to = max;
    if (range !== "*" && range !== "?") {
      const ends = range.split("-");
      const [start, end = start] = ends.map((text) => readValue(name, text));
      if (ends.length > 2 || start === undefined || end === undefined)
        return fail(`"${part}" isn't something cron understands here.`);
      for (const value of [start, end])
        if (value < min || value > max)
          return fail(`${value} is out of range. Use ${min} to ${max}.`);
      if (start > end)
        return fail(
          `the range ${range} runs backwards. Split it in two: ${ends[0]}-${name === "weekday" ? 6 : max},${min}-${ends[1]}.`,
        );
      from = start;
      // 5/15 means "from 5 on, every 15".
      to = step !== undefined && ends.length === 1 ? max : end;
    } else if (name === "weekday") to = 6;
    for (let value = from; value <= to; value += Number(step ?? 1))
      values.add(name === "weekday" ? value % 7 : value);
  }
  const size = name === "weekday" ? 7 : max - min + 1;
  return success({
    raw,
    values: [...values].sort((a, b) => a - b),
    star: /^[*?]/.test(raw),
    all: values.size === size,
    special,
  });
};

/** Lists things about a schedule that often surprise people. */
const findNotes = (fields: Record<FieldName, CronField>): string[] => {
  const notes: string[] = [];
  const { day, weekday } = fields;
  if (!day.all && !weekday.all) {
    if (!day.star && !weekday.star)
      notes.push(
        "Day of the month and day of the week are both set, so cron runs when either one matches, not only when both do.",
      );
    else
      notes.push(
        "One of the day fields starts with *, so standard Linux cron runs only when both match. Some other schedulers run when either matches, so test this one.",
      );
  }
  for (const name of ["second", "minute", "hour"] as const) {
    const { raw } = fields[name];
    const step = Number(/^\*\/(\d+)$/.exec(raw)?.[1]);
    const size = FIELDS[name].max + 1;
    if (!step || size % step === 0) continue;
    const start =
      name === "hour" ? "day" : name === "minute" ? "hour" : "minute";
    notes.push(
      step >= size
        ? `${raw} only ever matches 0, so this isn't every ${step} ${name}s. A step can't reach past the end of the ${start}.`
        : `${raw} starts again at 0 every ${start}, so the last gap is shorter than ${step} ${name}s.`,
    );
  }
  if (day.special.length || weekday.special.length)
    notes.push(
      "L, W and # are extras that ordinary Linux cron, GitHub Actions and Kubernetes don't understand.",
    );
  return notes;
};

/** Reads a cron expression with five fields, or six when it starts with seconds. */
export const parseCron = (text: string): Result<Cron> => {
  const input = text.trim().replace(/^["'`]|["'`]$/g, "");
  if (/^(?:cron|rate)\(/i.test(input))
    return failure(
      "This is the AWS form, which has a year and counts Sunday as 1. Enter only the first five fields, and use names such as MON for weekdays.",
    );
  if (/^@reboot$/i.test(input))
    return failure(
      "@reboot runs once when the computer starts, so it has no schedule to show.",
    );
  if (input.startsWith("@") && !ALIASES[input.toLowerCase()])
    return failure(
      `${input} isn't a known shortcut. Use ${Object.keys(ALIASES).join(", ")}.`,
    );
  const parts = (ALIASES[input.toLowerCase()] ?? input).split(/\s+/);
  if (parts.length < 5)
    return failure(
      `Cron needs five fields, and this has ${parts.length}: minute, hour, day of the month, month, day of the week.`,
    );
  if (parts.length > 6)
    return failure(
      "There are more than six fields. Leave out the command, and the year if there is one.",
    );
  const hasSeconds = parts.length === 6;
  const raws = hasSeconds ? parts : ["0", ...parts];
  const names = Object.keys(FIELDS) as FieldName[];
  const fields = {} as Record<FieldName, CronField>;
  for (const [index, name] of names.entries()) {
    const field = readField(name, raws[index]);
    if (!field.ok) return field;
    fields[name] = field.value;
  }
  const notes = findNotes(fields);
  if (hasSeconds) {
    notes.push(
      "This has six fields, so the first one is read as seconds. Linux cron, GitHub Actions and Kubernetes accept only five.",
    );
    if (/\d/.test(fields.weekday.raw))
      notes.push(
        "Quartz counts Sunday as 1, while other schedulers count it as 0. Names such as MON are safe in both.",
      );
  }
  return success({ ...fields, hasSeconds, notes });
};
