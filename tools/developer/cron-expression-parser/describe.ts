import type { Cron, CronField, SpecialDay } from "./parse";

const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );
export const WEEKDAYS =
  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
const NTH = ["", "first", "second", "third", "fourth", "fifth"];
/** Longer lists than this are cut in the middle. */
const LONG_LIST = 7;

/** Joins words as "a, b and c", shortening long lists to "a, b, c … z". */
const list = (words: readonly string[]): string => {
  if (words.length > LONG_LIST)
    return `${words.slice(0, 3).join(", ")} … ${words.at(-1)}`;
  return words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
};

/** Writes a number with two digits. */
const two = (value: number): string => String(value).padStart(2, "0");

/** Writes a day number as 1st, 2nd, 3rd and so on. */
const ordinal = (value: number): string => {
  const ending =
    value > 10 && value < 14
      ? "th"
      : (["th", "st", "nd", "rd"][value % 10] ?? "th");
  return `${value}${ending}`;
};

/** Returns the gap when values are evenly spaced from 0 and fill the whole range, such as 0, 15, 30, 45. */
const evenStep = (values: readonly number[], size: number) => {
  const step = values[1];
  return values[0] === 0 &&
    values.length > 1 &&
    values.length * step === size &&
    values.every((value, index) => value === index * step)
    ? step
    : undefined;
};

/** Returns whether three or more values follow each other without a gap. */
const isRun = (values: readonly number[]): boolean =>
  values.length > 2 && values.at(-1)! - values[0] === values.length - 1;

/** Describes the minutes, assuming there is more than one or that the hour isn't simple. */
const minutesText = ({ values, all }: CronField): string => {
  if (all) return "Every minute";
  const step = evenStep(values, 60);
  if (step) return `Every ${step} minutes`;
  if (values.length === 1)
    return values[0]
      ? `At ${values[0]} ${values[0] === 1 ? "minute" : "minutes"} past the hour`
      : "On the hour";
  return isRun(values)
    ? `Every minute from ${values[0]} to ${values.at(-1)} past the hour`
    : `At ${list(values.map(String))} minutes past the hour`;
};

/** Describes the times of day. */
const timeText = ({ minute, hour }: Cron): string => {
  const { values: hours } = hour;
  if (minute.values.length * hours.length <= 6)
    return `At ${list(hours.flatMap((h) => minute.values.map((m) => `${two(h)}:${two(m)}`)))}`;
  if (minute.values.length === 1) {
    const past = two(minute.values[0]);
    const step = evenStep(hours, 24);
    if (hour.all)
      return minute.values[0]
        ? `Every hour, at ${past} minutes past`
        : "Every hour, on the hour";
    if (step) return `Every ${step} hours, starting at 00:${past}`;
    if (isRun(hours))
      return `Every hour from ${two(hours[0])}:${past} to ${two(hours.at(-1)!)}:${past}`;
  }
  const minutes = minutesText(minute);
  if (hour.all) return minutes;
  if (hours.length === 1 || isRun(hours))
    return `${minutes}, from ${two(hours[0])}:00 to ${two(hours.at(-1)!)}:59`;
  return `${minutes}, during the hours ${list(hours.map(two))}`;
};

/** Describes one special day rule. */
const specialText = (rule: SpecialDay): string => {
  if (rule.type === "last") return "the last day of the month";
  if (rule.type === "nearest-weekday")
    return `the weekday nearest to the ${ordinal(rule.day)}`;
  return `the ${rule.type === "last-weekday" ? "last" : NTH[rule.nth]} ${WEEKDAYS[rule.weekday]} of the month`;
};

/** Describes the weekdays, e.g. "Monday to Friday". */
const weekdaysText = ({ values, special }: CronField): string => {
  // Sunday belongs at the end of a range such as Friday to Sunday.
  const sundayLast = values.map((value) => value || 7).sort((a, b) => a - b);
  const run = [values, sundayLast].find(isRun);
  if (run) return `${WEEKDAYS[run[0]]} to ${WEEKDAYS[run.at(-1)! % 7]}`;
  return list([
    ...sundayLast.map((value) => WEEKDAYS[value % 7]),
    ...special.map(specialText),
  ]);
};

/** Describes the days of the month, e.g. "the 1st and 15th". */
const daysText = ({ values, special }: CronField): string => {
  const days = isRun(values)
    ? [`the ${ordinal(values[0])} to the ${ordinal(values.at(-1)!)}`]
    : values.length
      ? [`the ${list(values.map(ordinal))}`]
      : [];
  return list([...days, ...special.map(specialText)]);
};

/** Describes which days match. */
const dateText = ({ day, weekday }: Cron): string => {
  if (day.all && weekday.all) return "every day";
  // Without a star, one matching field is enough, so 1-31 beside a weekday means every day.
  if (!day.star && !weekday.star && (day.all || weekday.all))
    return "every day";
  if (day.all) return `on ${weekdaysText(weekday)}`;
  if (weekday.all) return `on ${daysText(day)}`;
  return day.star || weekday.star
    ? `on ${daysText(day)}, but only if that is ${weekday.values.length > 1 ? "one of " : ""}${weekdaysText(weekday)}`
    : `on ${daysText(day)}, and also on ${weekdaysText(weekday)}`;
};

/** Says in plain English when a cron expression runs. */
export const describeCron = (cron: Cron): string => {
  const { second, minute, hour, month } = cron;
  const frequent = minute.all && hour.all;
  let time = timeText(cron);
  if (second.all) time = frequent ? "Every second" : `Every second of: ${time}`;
  else if (second.values.length > 1 || second.values[0]) {
    const step = evenStep(second.values, 60);
    const seconds = step
      ? `Every ${step} seconds`
      : `At second ${list(second.values.map(String))}`;
    time = frequent && step ? seconds : `${seconds} of: ${time}`;
  }
  const days = dateText(cron);
  const months = month.all
    ? ""
    : isRun(month.values)
      ? `from ${MONTHS[month.values[0] - 1]} to ${MONTHS[month.values.at(-1)! - 1]}`
      : `in ${list(month.values.map((value) => MONTHS[value - 1]))}`;
  // "Every 5 minutes" is already clear without "every day".
  const showDays = days !== "every day" || time.startsWith("At ") || months;
  return [time, showDays && days, months].filter(Boolean).join(", ");
};

/** Says what one field allows, for the table of fields. */
export const describeField = (
  name: "minute" | "hour" | "day" | "month" | "weekday" | "second",
  field: CronField,
): string => {
  if (field.all)
    return `Every ${name === "weekday" ? "day of the week" : name}`;
  if (name === "month")
    return list(field.values.map((value) => MONTHS[value - 1]));
  if (name === "weekday") return weekdaysText(field);
  return list([...field.values.map(String), ...field.special.map(specialText)]);
};
