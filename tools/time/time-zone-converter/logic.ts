import { wallAt, type Wall } from "../_kit/zones";
import { fromWallTime } from "../unix-timestamp-converter/logic";

export type Converted = {
  ms: number;
  from: Wall;
  to: Wall[];
  /** Set when clocks in the first zone skip or repeat this time. */
  note?: "skipped" | "twice";
};

/** Converts a date and time in one zone to several others. */
export const convertTime = (
  date: string,
  time: string,
  from: string,
  to: readonly string[],
): Converted | undefined => {
  const moment = fromWallTime(date, time, from);
  if (!moment) return undefined;
  return {
    ...moment,
    from: wallAt(moment.ms, from),
    to: to.map((zone) => wallAt(moment.ms, zone)),
  };
};
