import { parseDay, type DayNumber } from "@/lib/dates";

/** Days needed in the year itself. */
export const MIN_DAYS = 31;
/** Days needed over three years, with older years counted in part. */
export const LIMIT = 183;

/** Days present in the year of the test, the year before, and the year before that. */
export type YearDays = readonly [
  current: number,
  before: number,
  earlier: number,
];

export type TestResult = {
  /** Days that count: all of this year, a third of last year, a sixth of the year before. */
  counted: number;
  meets: boolean;
  /** Enough counted days, but fewer than 31 in the year itself. */
  tooFewThisYear: boolean;
  /** Most days someone can spend this year without meeting the test. */
  mostDays: number;
  /** Someone who meets the test on fewer than 183 days this year may claim a closer connection abroad. */
  closerConnection: boolean;
};

/** Counts in sixths of a day, so thirds and sixths add up exactly. */
const sixths = ([current, before, earlier]: YearDays): number =>
  6 * current + 2 * before + earlier;

/** Runs the substantial presence test for one calendar year. */
export const presenceTest = (days: YearDays): TestResult => {
  const total = sixths(days);
  const enough = total >= 6 * LIMIT;
  const meets = enough && days[0] >= MIN_DAYS;
  const older = 2 * days[1] + days[2];
  return {
    counted: total / 6,
    meets,
    tooFewThisYear: enough && !meets,
    mostDays: Math.max(MIN_DAYS - 1, Math.ceil((6 * LIMIT - older) / 6) - 1),
    closerConnection: meets && days[0] < LIMIT,
  };
};

/** One visit; the days of arrival and departure both count. */
export type Visit = { from: DayNumber; to: DayNumber };

/** Lists the days of a calendar year that fall in the visits, each once, in order. */
export const daysInYear = (
  visits: readonly Visit[],
  year: number,
): DayNumber[] => {
  const start = parseDay(`${year}-01-01`)!;
  const end = parseDay(`${year}-12-31`)!;
  const days = new Set<DayNumber>();
  for (const { from, to } of visits)
    for (let day = Math.max(from, start); day <= Math.min(to, end); day += 1)
      days.add(day);
  return [...days].sort((a, b) => a - b);
};

export type VisitTest = TestResult & {
  days: YearDays;
  /** The day on which the test was met. */
  metOn?: DayNumber;
  /** First day in the US that year, when residency usually starts. */
  firstDay?: DayNumber;
};

/** Runs the test for a year from a list of visits. */
export const testVisits = (
  visits: readonly Visit[],
  year: number,
): VisitTest => {
  const present = daysInYear(visits, year);
  const days: YearDays = [
    present.length,
    daysInYear(visits, year - 1).length,
    daysInYear(visits, year - 2).length,
  ];
  const result = presenceTest(days);
  return {
    ...result,
    days,
    metOn: result.meets ? present[result.mostDays] : undefined,
    firstDay: present[0],
  };
};
