import { weekdayOf } from "../_kit/calendar";
import { wallAt, type Wall } from "../_kit/zones";
import { fromWallTime } from "../unix-timestamp-converter/logic";

/** How a meeting falls for someone: in working hours, a little outside them, or in their own time. */
export type Fit = "work" | "edge" | "rest";

export type Hours = {
  /** Working day in minutes after midnight. */
  start: number;
  end: number;
  /** Length of the meeting in minutes. */
  length: number;
};

const COST: Readonly<Record<Fit, number>> = { work: 0, edge: 1, rest: 4 };

/** Judges a meeting by the local clock where it starts. Saturdays and Sundays are always own time. */
export const fitOf = (
  { day, minutes }: Pick<Wall, "day" | "minutes">,
  { start, end, length }: Hours,
): Fit => {
  if (weekdayOf(day) % 6 === 0) return "rest";
  const finish = minutes + length;
  if (minutes >= start && finish <= end) return "work";
  // Up to two hours early or three hours late is awkward, but people do it.
  return minutes >= start - 120 && finish <= end + 180 ? "edge" : "rest";
};

export type Slot = {
  ms: number;
  cells: (Wall & { fit: Fit })[];
  cost: number;
};

/** Lays out the 24 hours of a day in the first zone, with the time and fit in every zone. */
export const planDay = (
  date: string,
  zones: readonly string[],
  hours: Hours,
): Slot[] =>
  Array.from({ length: 24 }, (_, hour) =>
    fromWallTime(date, `${String(hour).padStart(2, "0")}:00`, zones[0]),
  ).flatMap((moment) => {
    // An hour the clocks jump over doesn't exist, so it is left out.
    if (!moment || moment.note === "skipped") return [];
    const cells = zones.map((zone) => {
      const wall = wallAt(moment.ms, zone);
      return { ...wall, fit: fitOf(wall, hours) };
    });
    return [
      {
        ms: moment.ms,
        cells,
        cost: cells.reduce((sum, { fit }) => sum + COST[fit], 0),
      },
    ];
  });

/** Picks the start that suits everyone best; between equals, the one in the middle of the run. */
export const bestSlot = (slots: readonly Slot[]): Slot | undefined => {
  const least = Math.min(...slots.map(({ cost }) => cost));
  const equal = slots.filter(({ cost }) => cost === least);
  return equal[Math.floor((equal.length - 1) / 2)];
};
