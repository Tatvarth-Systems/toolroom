import { parseCsv } from "@/tools/data/_table/csv";
import { parseDateLoose } from "@/tools/data/_table/dates";
import { parseLooseNumber } from "@/tools/data/_table/table";

export const YEAR = 365.25;
const DAY = 86_400_000;
const MONTH = YEAR / 12;

/** The longest forecast in years. Beyond this, the figures say nothing. */
export const MOST_YEARS = 50;
const MOST_ROWS = 5000;

export type Row = {
  /** Days since the first row, and days until the next one. */
  day: number;
  days: number;
  /** Day that the rate belongs to: the middle of the month for a total. */
  at: number;
  /** Production for each day. */
  rate: number;
};

export type History = {
  rows: Row[];
  /** Time of the first row in milliseconds, when the list has dates. */
  start?: number;
  skipped: number;
  problem?: string;
};

const MONTH_YEAR = /^([a-z]{3})[a-z]*[\s.,'’/-]*(\d{4}|\d{2})$/i;
const NUMBER_YEAR = /^(\d{1,2})[/.-](\d{4})$/;

/** Reads a day, or a month such as Jan-26 or 01/2026, as milliseconds. */
export const readDay = (cell: string): number | undefined => {
  const text = cell.trim();
  const short = MONTH_YEAR.exec(text);
  const plain = NUMBER_YEAR.exec(text);
  const iso = parseDateLoose(
    short
      ? `1 ${short[1]} ${short[2]}`
      : plain
        ? `1/${plain[1]}/${plain[2]}`
        : text,
  );
  const time = iso ? Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) : NaN;
  return Number.isNaN(time) ? undefined : time;
};

/** Reads the history: a date and a figure on each line, or figures alone for one month each. */
export const readHistory = (text: string, isTotal: boolean): History => {
  const cells = parseCsv(text).rows.filter((row) =>
    row.some((cell) => cell.trim()),
  );
  const isDated =
    cells.filter((row) => readDay(row[0] ?? "") !== undefined).length >
    cells.length / 2;
  let skipped = 0;
  const found: { time: number; value: number }[] = [];
  for (const row of cells.slice(0, MOST_ROWS)) {
    const time = isDated ? readDay(row[0]) : found.length * MONTH * DAY;
    // The last figure of a line without dates, so that a column of month numbers does no harm.
    const value = isDated
      ? row
          .slice(1)
          .map(parseLooseNumber)
          .find((one) => one !== null)
      : row.map(parseLooseNumber).findLast((one) => one !== null);
    if (time === undefined || typeof value !== "number" || value < 0)
      skipped += 1;
    else found.push({ time, value });
  }
  found.sort((a, b) => a.time - b.time);
  const twice = found.some(
    ({ time }, index) => index > 0 && time === found[index - 1].time,
  );
  if (twice)
    return {
      rows: [],
      skipped,
      problem:
        "A date appears twice. Use the figures of one well or one field.",
    };
  const gaps = found
    .slice(1)
    .map(({ time }, index) => (time - found[index].time) / DAY)
    .sort((a, b) => a - b);
  const usual = gaps[Math.floor(gaps.length / 2)] ?? MONTH;
  const rows = found.map(({ time, value }, index) => {
    const next = found[index + 1];
    const days = next ? (next.time - time) / DAY : usual;
    return {
      day: (time - found[0].time) / DAY,
      at: (time - found[0].time) / DAY + (isTotal ? days / 2 : 0),
      days,
      rate: isTotal ? value / days : value,
    };
  });
  return {
    rows,
    skipped,
    ...(isDated && found.length && { start: found[0].time }),
    ...(text.trim() &&
      rows.length < 3 && { problem: "Enter at least three figures" }),
  };
};

export type Curve = {
  /** Rate on the first day of the fit, for each day. */
  initial: number;
  /** Nominal decline for each year on the first day of the fit. */
  decline: number;
  b: number;
};

/** Returns the rate of a curve after some years (Arps). */
export const rateAt = (
  { initial, decline, b }: Curve,
  years: number,
): number =>
  b < 1e-6
    ? initial * Math.exp(-decline * years)
    : initial * (1 + b * decline * years) ** (-1 / b);

/** Returns the nominal decline for each year after some years. */
export const declineAt = ({ decline, b }: Curve, years: number): number =>
  decline / (1 + b * decline * years);

/** Returns the years until a curve falls to a rate, counted from its start. */
export const yearsTo = (
  { initial, decline, b }: Curve,
  rate: number,
): number =>
  b < 1e-6
    ? Math.log(initial / rate) / decline
    : ((initial / rate) ** b - 1) / (b * decline);

/** Returns what a curve produces from its start until some years later. */
export const produced = (curve: Curve, years: number): number => {
  const { initial, decline, b } = curve;
  const last = rateAt(curve, years);
  const perDay =
    b < 1e-6
      ? (initial - last) / decline
      : Math.abs(b - 1) < 1e-6
        ? (initial / decline) * Math.log(initial / last)
        : (initial ** b / ((1 - b) * decline)) *
          (initial ** (1 - b) - last ** (1 - b));
  return perDay * YEAR;
};

type Fit = Curve & { r2: number };

/** Fits a curve with a given b to points in years and rates, by least squares on the logarithm of the rate. */
export const fitCurve = (
  points: readonly { years: number; rate: number }[],
  b: number,
): Fit => {
  const logs = points.map(({ rate }) => Math.log(rate));
  const mean = logs.reduce((sum, one) => sum + one, 0) / logs.length;
  const spread = logs.reduce((sum, one) => sum + (one - mean) ** 2, 0);
  /** Finds the best start and what is left over for one decline. */
  const test = (decline: number) => {
    const bends = points.map(({ years }) =>
      Math.log(rateAt({ initial: 1, decline, b }, years)),
    );
    const start =
      logs.reduce((sum, one, index) => sum + one - bends[index], 0) /
      logs.length;
    return {
      start,
      left: logs.reduce(
        (sum, one, index) => sum + (one - start - bends[index]) ** 2,
        0,
      ),
    };
  };
  let best = -4;
  for (let power = -4; power <= 2.5; power += 0.05)
    if (test(10 ** power).left < test(10 ** best).left) best = power;
  let [low, high] = [best - 0.05, best + 0.05];
  for (let round = 0; round < 40; round += 1) {
    const [a, c] = [low + (high - low) * 0.382, low + (high - low) * 0.618];
    if (test(10 ** a).left < test(10 ** c).left) high = c;
    else low = a;
  }
  const decline = 10 ** ((low + high) / 2);
  const { start, left } = test(decline);
  return {
    initial: Math.exp(start),
    decline,
    b,
    r2: spread ? 1 - left / spread : 1,
  };
};

/** Fits the b between 0 and 1 that leaves the least over. */
export const fitBest = (
  points: readonly { years: number; rate: number }[],
): Fit => {
  let best = fitCurve(points, 0);
  for (let step = 1; step <= 20; step += 1) {
    const next = fitCurve(points, step / 20);
    if (next.r2 > best.r2 + 1e-9) best = next;
  }
  const middle = best.b;
  for (let step = -4; step <= 4; step += 1) {
    const b = middle + step / 100;
    if (b < 0 || b > 1) continue;
    const next = fitCurve(points, b);
    if (next.r2 > best.r2 + 1e-9) best = next;
  }
  return best;
};

/** Picks the points to fit: those with production, from the highest rate on when asked. */
export const pickPoints = (rows: readonly Row[], isFromPeak: boolean) => {
  const peak = rows.reduce(
    (top, { rate }, index) => (rate > rows[top].rate ? index : top),
    0,
  );
  const from = isFromPeak ? peak : 0;
  return {
    startDay: rows[from]?.at ?? 0,
    points: rows
      .slice(from)
      .filter(({ rate }) => rate > 0)
      .map(({ at, rate }) => ({ years: (at - rows[from].at) / YEAR, rate })),
  };
};

/** Looks ahead from now to the least rate worth producing. Times are years since the start of the fit. */
export const forecast = (curve: Curve, now: number, limit: number) => {
  const reach = yearsTo(curve, limit);
  const end = Math.min(Math.max(reach, now), now + MOST_YEARS);
  return {
    end,
    isCut: reach > now + MOST_YEARS,
    remaining: produced(curve, end) - produced(curve, now),
  };
};
