import { absolute, gasZ, STANDARD } from "../_kit/gas";
import { boreArea } from "../_kit/pipes";
import { toBase, type System } from "../_kit/units";
import { readChainage, type LineError } from "../chainage-calculator/logic";

export type Point = {
  km: number;
  /** Minutes after midnight of the launch day when the pig really passed, if known. */
  passed?: number;
};

/** Reads a time of day such as 6:05 or 18:40, in minutes after midnight. */
export const readTime = (text: string): number | undefined => {
  const parts = /^(\d{1,2})[:.](\d{2})$/.exec(text.trim());
  if (!parts) return undefined;
  const [hours, minutes] = [Number(parts[1]), Number(parts[2])];
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : undefined;
};

/** Writes minutes after midnight as a time, with the number of days since the launch. */
export const writeTime = (minutes: number): string => {
  const whole = Math.round(minutes);
  const days = Math.floor(whole / 1440);
  const rest = whole - days * 1440;
  const time = `${String(Math.floor(rest / 60)).padStart(2, "0")}:${String(rest % 60).padStart(2, "0")}`;
  return days ? `${time} (${days > 0 ? "+" : "−"}${Math.abs(days)} d)` : time;
};

/**
 * Reads the points, one on each line: chainage and, once the pig has passed, the time. The first is
 * the launcher. Times always run forward, so one that is earlier on the clock is on the next day.
 */
export const readPoints = (
  text: string,
  launch: number,
  /** Length in km of 1 in the list, for mileposts. */
  scale = 1,
): { points: Point[]; errors: LineError[] } => {
  const points: Point[] = [];
  const errors: LineError[] = [];
  let latest = launch;
  text.split(/\r?\n/).forEach((content, index) => {
    if (!content.trim()) return;
    const line = index + 1;
    const chainage = readChainage(content);
    if (!chainage) {
      errors.push({ line, message: "Start with the chainage, e.g. 24.500" });
      return;
    }
    const time = chainage.rest ? readTime(chainage.rest) : undefined;
    if (chainage.rest && time === undefined) {
      errors.push({ line, message: "Write the time as 14:05" });
      return;
    }
    if (points.some(({ km }) => km === chainage.km * scale)) {
      errors.push({ line, message: "This chainage is there twice" });
      return;
    }
    let passed = points.length ? time : undefined;
    if (passed !== undefined) {
      while (passed < latest) passed += 1440;
      latest = passed;
    }
    points.push({
      km: chainage.km * scale,
      ...(passed !== undefined && { passed }),
    });
  });
  // A pig may run towards lower chainage, but never back and forth.
  const isUp = points.length < 2 || points[1].km > points[0].km;
  const turn = points.findIndex(
    ({ km }, index) => index > 0 && km > points[index - 1].km !== isUp,
  );
  if (turn > 0)
    errors.push({
      line: 0,
      message: "List the points in the order in which the pig passes them",
    });
  return { points, errors };
};

/** Rewrites the chainages of a list in another unit and keeps the times. */
export const convertPoints = (
  text: string,
  from: System,
  to: System,
): string => {
  const factor = toBase(1, "distance", from) / toBase(1, "distance", to);
  if (factor === 1) return text;
  return text
    .split("\n")
    .map((line) => {
      const chainage = readChainage(line);
      return chainage
        ? [(chainage.km * factor).toFixed(3), chainage.rest]
            .filter(Boolean)
            .join(", ")
        : line;
    })
    .join("\n");
};

export type Run = {
  /** Outside diameter and wall in mm. */
  diameter: number;
  wall: number;
  /** Share of the flow that passes by the pig, 0 to 1. */
  slip: number;
} & (
  | { fluid: "liquid"; /** m³/h. */ flow: number }
  | {
      fluid: "gas";
      /** Standard m³ per day. */
      flow: number;
      /** Gauge pressures in bar at the launcher and at the last point. */
      from: number;
      to: number;
      celsius: number;
      gravity: number;
    }
);

/**
 * Returns the minutes that a pig needs from the launcher to a share of the way. Gas expands on its way,
 * so the pig speeds up: the square of the pressure falls evenly, and the time is the integral of it.
 */
export const travelMinutes = (
  run: Run,
  /** Length of the whole run in km. */
  length: number,
): ((share: number) => number) | undefined => {
  const space = boreArea(run.diameter, run.wall) * length * 1000;
  if (run.fluid === "liquid") {
    const total = (space / (run.flow * (1 - run.slip))) * 60;
    return (share) => total * share;
  }
  const [first, last] = [absolute(run.from), absolute(run.to)];
  const mean =
    first === last
      ? first
      : ((2 / 3) * (first ** 3 - last ** 3)) / (first ** 2 - last ** 2);
  const z = gasZ(mean, run.celsius, run.gravity);
  if (z === undefined) return undefined;
  /** Returns the mean pressure up to a share of the way, times that share. */
  const held = (share: number): number => {
    const fall = first ** 2 - last ** 2;
    if (Math.abs(fall) < 1e-9) return first * share;
    const here = Math.sqrt(first ** 2 - fall * share);
    return ((2 / 3) * (first ** 3 - here ** 3)) / fall;
  };
  const standard =
    ((space / STANDARD.bar) * (STANDARD.kelvin / (run.celsius + 273.15))) / z;
  return (share) =>
    ((standard * held(share)) / (run.flow * (1 - run.slip))) * 1440;
};

export type Passing = {
  km: number;
  /** Distance from the launcher in km. */
  distance: number;
  /** Minutes after midnight of the launch day. */
  time: number;
  isActual: boolean;
  /** Speed on the way from the point before, in m/s. */
  speed: number;
};

/**
 * Lists when the pig passes each point. Every time that was really seen corrects the rest: what is
 * left to run is scaled by how the pig did so far.
 */
export const trackPig = (
  points: readonly Point[],
  launch: number,
  minutes: (share: number) => number,
): {
  passings: Passing[];
  /** Real time over planned time so far. */ pace: number;
} => {
  const start = points[0].km;
  const length = Math.abs(points.at(-1)!.km - start);
  /** Returns the planned minutes from the launcher to a point. */
  const planned = ({ km }: Point) => minutes(Math.abs(km - start) / length);
  let pace = 1;
  let anchor = { time: launch, planned: 0 };
  const seen = points.filter(({ passed }) => passed !== undefined).at(-1);
  if (seen) {
    const real = seen.passed! - launch;
    if (real > 0) pace = real / planned(seen);
    anchor = { time: seen.passed!, planned: planned(seen) };
  }
  /** Finds the time at a point that nobody watched, between the times that are known around it. */
  const estimate = (point: Point, index: number): number => {
    const next = points.slice(index).find(({ passed }) => passed !== undefined);
    if (!next) return anchor.time + (planned(point) - anchor.planned) * pace;
    const previous = points
      .slice(1, index)
      .findLast(({ passed }) => passed !== undefined);
    const [since, done] = previous
      ? [previous.passed!, planned(previous)]
      : [launch, 0];
    const share = (planned(point) - done) / (planned(next) - done);
    return since + (next.passed! - since) * share;
  };
  const passings: Passing[] = [];
  points.forEach((point, index) => {
    const time =
      index === 0 ? launch : (point.passed ?? estimate(point, index));
    const before = passings[index - 1];
    const distance = Math.abs(point.km - start);
    passings.push({
      km: point.km,
      distance,
      time,
      isActual: index === 0 || point.passed !== undefined,
      speed:
        before && time > before.time
          ? ((distance - before.distance) * 1000) / ((time - before.time) * 60)
          : 0,
    });
  });
  return { passings, pace };
};
