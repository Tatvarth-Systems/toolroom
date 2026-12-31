import { toIsoDate, type DayNumber } from "@/lib/dates";
import { weekdayOf } from "@/tools/time/_kit/calendar";

import { GAZETTED, HOLIDAY_YEAR, readHolidays, type Holiday } from "./holidays";

/** A holiday on its real date, or the day off given for one that falls on a weekend. */
export type PublicHoliday = { day: DayNumber; name: string };

/** Returns the day number of a date. */
const at = (year: number, month: number, date: number): DayNumber =>
  Date.UTC(year, month - 1, date) / 86_400_000;

/** Returns Easter Sunday in the western churches, by the method of Meeus, Jones and Butcher. */
export const easterSunday = (year: number): DayNumber => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const e = b % 4;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const i = Math.floor(c / 4);
  const l = (32 + 2 * e + 2 * i - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return at(year, Math.floor(n / 31), (n % 31) + 1);
};

/** Returns the nth of a weekday in a month, 0 for Sunday. */
const nth = (year: number, month: number, weekday: number, n: number) => {
  const first = at(year, month, 1);
  return first + ((weekday - weekdayOf(first) + 7) % 7) + (n - 1) * 7;
};

/** Returns the last Monday of a month. */
const lastMonday = (year: number, month: number): DayNumber => {
  const last = at(year, month + 1, 1) - 1;
  return last - ((weekdayOf(last) + 6) % 7);
};

/** Tells whether a day is a Saturday or Sunday. */
const isWeekend = (day: DayNumber): boolean =>
  weekdayOf(day) === 0 || weekdayOf(day) === 6;

/** Adds the day off that US federal offices take: Friday for a Saturday, Monday for a Sunday. */
const observed = (holiday: PublicHoliday): PublicHoliday[] => {
  const weekday = weekdayOf(holiday.day);
  return isWeekend(holiday.day)
    ? [
        holiday,
        {
          day: holiday.day + (weekday === 6 ? -1 : 1),
          name: `${holiday.name} (observed)`,
        },
      ]
    : [holiday];
};

/** Adds UK substitute days: each holiday at a weekend moves to the next weekday that isn't a holiday itself. */
const substituted = (holidays: readonly PublicHoliday[]): PublicHoliday[] => {
  const taken = new Set(
    holidays.map(({ day }) => day).filter((day) => !isWeekend(day)),
  );
  return holidays.flatMap((holiday) => {
    if (!isWeekend(holiday.day)) return [holiday];
    let day = holiday.day;
    while (isWeekend(day) || taken.has(day)) day += 1;
    taken.add(day);
    return [holiday, { day, name: `${holiday.name} (substitute day)` }];
  });
};

/** Lists US federal holidays by the rules of 5 U.S.C. 6103. */
const unitedStates = (year: number): PublicHoliday[] =>
  [
    { day: at(year, 1, 1), name: "New Year's Day" },
    { day: nth(year, 1, 1, 3), name: "Martin Luther King Jr. Day" },
    { day: nth(year, 2, 1, 3), name: "Presidents' Day" },
    { day: lastMonday(year, 5), name: "Memorial Day" },
    { day: at(year, 6, 19), name: "Juneteenth" },
    { day: at(year, 7, 4), name: "Independence Day" },
    { day: nth(year, 9, 1, 1), name: "Labor Day" },
    { day: nth(year, 10, 1, 2), name: "Columbus Day" },
    { day: at(year, 11, 11), name: "Veterans Day" },
    { day: nth(year, 11, 4, 4), name: "Thanksgiving" },
    { day: at(year, 12, 25), name: "Christmas Day" },
  ].flatMap(observed);

type UkPart = "england" | "scotland" | "ireland";

/** Bank holidays the UK added for a single year, from the list on GOV.UK. */
const UK_EXTRA: readonly (Holiday & { year: number; only?: UkPart })[] = [
  { year: 2022, month: 6, date: 3, name: "Platinum Jubilee bank holiday" },
  {
    year: 2022,
    month: 9,
    date: 19,
    name: "State Funeral of Queen Elizabeth II",
  },
  { year: 2023, month: 5, date: 8, name: "Coronation of King Charles III" },
  {
    year: 2026,
    month: 6,
    date: 15,
    name: "World Cup bank holiday",
    only: "scotland",
  },
];

/** Lists the bank holidays of a part of the UK, as GOV.UK does. */
const unitedKingdom =
  (part: UkPart) =>
  (year: number): PublicHoliday[] => {
    const easter = easterSunday(year);
    const isScotland = part === "scotland";
    const isIreland = part === "ireland";
    return substituted([
      { day: at(year, 1, 1), name: "New Year's Day" },
      ...(isScotland ? [{ day: at(year, 1, 2), name: "2nd January" }] : []),
      ...(isIreland
        ? [{ day: at(year, 3, 17), name: "St Patrick's Day" }]
        : []),
      { day: easter - 2, name: "Good Friday" },
      ...(isScotland ? [] : [{ day: easter + 1, name: "Easter Monday" }]),
      { day: nth(year, 5, 1, 1), name: "Early May bank holiday" },
      {
        // Moved in 2022 to sit next to the Platinum Jubilee.
        day: year === 2022 ? at(2022, 6, 2) : lastMonday(year, 5),
        name: "Spring bank holiday",
      },
      ...UK_EXTRA.filter(
        (extra) => extra.year === year && (extra.only ?? part) === part,
      ).map(({ month, date, name }) => ({ day: at(year, month, date), name })),
      ...(isIreland
        ? [{ day: at(year, 7, 12), name: "Battle of the Boyne" }]
        : []),
      {
        day: isScotland ? nth(year, 8, 1, 1) : lastMonday(year, 8),
        name: "Summer bank holiday",
      },
      ...(isScotland
        ? [{ day: at(year, 11, 30), name: "St Andrew's Day" }]
        : []),
      { day: at(year, 12, 25), name: "Christmas Day" },
      { day: at(year, 12, 26), name: "Boxing Day" },
    ]);
  };

type Province = "federal" | "ontario" | "quebec" | "bc" | "alberta";

/** Adds the Monday off for a holiday that moves when it falls on a Sunday. */
const movedFromSunday = (day: DayNumber, name: string): PublicHoliday[] =>
  weekdayOf(day)
    ? [{ day, name }]
    : [
        { day, name },
        { day: day + 1, name: `${name} (observed)` },
      ];

/** Lists the holidays that the labour law of a province, or of the federal sector, gives. */
const canada =
  (place: Province) =>
  (year: number): PublicHoliday[] => {
    /** Adds a holiday in some places only. */
    const only = (places: readonly Province[], day: DayNumber, name: string) =>
      places.includes(place) ? [{ day, name }] : [];
    const isQuebec = place === "quebec";
    return [
      { day: at(year, 1, 1), name: "New Year's Day" },
      ...only(["ontario", "bc", "alberta"], nth(year, 2, 1, 3), "Family Day"),
      { day: easterSunday(year) - 2, name: "Good Friday" },
      {
        // The Monday before 25 May.
        day: at(year, 5, 24) - ((weekdayOf(at(year, 5, 24)) + 6) % 7),
        name: isQuebec ? "Patriots' Day" : "Victoria Day",
      },
      // National Holiday Act, section 5: the 25th for all who don't usually work on Sundays.
      ...(isQuebec
        ? movedFromSunday(at(year, 6, 24), "Quebec National Holiday")
        : []),
      // Holidays Act, section 2(2): 2 July throughout Canada when the 1st is a Sunday.
      ...movedFromSunday(at(year, 7, 1), "Canada Day"),
      ...only(["bc"], nth(year, 8, 1, 1), "B.C. Day"),
      { day: nth(year, 9, 1, 1), name: "Labour Day" },
      ...only(
        // A holiday in British Columbia since 2023.
        year < 2023 ? ["federal"] : ["federal", "bc"],
        at(year, 9, 30),
        "National Day for Truth and Reconciliation",
      ),
      { day: nth(year, 10, 1, 2), name: "Thanksgiving" },
      ...only(
        ["federal", "bc", "alberta"],
        at(year, 11, 11),
        "Remembrance Day",
      ),
      { day: at(year, 12, 25), name: "Christmas Day" },
      ...only(["federal", "ontario"], at(year, 12, 26), "Boxing Day"),
    ];
  };

/** Days that all of Australia keeps in 2027, with the days off that states add for Christmas. */
const AUSTRALIA = `
01-01 New Year's Day
01-26 Australia Day
03-26 Good Friday
03-29 Easter Monday
12-25 Christmas Day
12-26 Boxing Day
12-27 Christmas Day (additional day)
12-28 Boxing Day (additional day)`;

const EASTER_WEEKEND = `
03-27 Easter Saturday
03-28 Easter Sunday`;

/** Days of the states and territories in 2027, on top of the common ones. Part-days, show days and bank holidays are left out. */
const AUSTRALIAN_STATES = {
  "au-nsw": `${EASTER_WEEKEND}
04-25 Anzac Day
04-26 Anzac Day (additional day)
06-14 King's Birthday
10-04 Labour Day`,
  "au-vic": `${EASTER_WEEKEND}
03-08 Labour Day
04-25 Anzac Day
06-14 King's Birthday
11-02 Melbourne Cup Day`,
  "au-qld": `${EASTER_WEEKEND}
04-26 Anzac Day
05-03 Labour Day
10-04 King's Birthday`,
  "au-wa": `
03-28 Easter Sunday
03-01 Labour Day
04-25 Anzac Day
04-26 Anzac Day (additional day)
06-07 Western Australia Day
09-27 King's Birthday`,
  "au-sa": `${EASTER_WEEKEND}
03-08 Adelaide Cup Day
04-25 Anzac Day
06-14 King's Birthday
10-04 Labour Day`,
  "au-tas": `
03-28 Easter Sunday
03-08 Eight Hours Day
04-25 Anzac Day
06-14 King's Birthday`,
  "au-act": `${EASTER_WEEKEND}
03-08 Canberra Day
04-25 Anzac Day
04-26 Anzac Day (additional day)
05-31 Reconciliation Day
06-14 King's Birthday
10-04 Labour Day`,
  "au-nt": `${EASTER_WEEKEND}
04-26 Anzac Day
05-03 May Day
06-14 King's Birthday
08-02 Picnic Day`,
} as const;

/** Turns a list that is known for one year only into a rule that gives nothing for the others. */
const knownFor =
  (holidays: readonly Holiday[]) =>
  (year: number): PublicHoliday[] =>
    year === HOLIDAY_YEAR
      ? holidays.map(({ month, date, name }) => ({
          day: at(year, month, date),
          name,
        }))
      : [];

/** Builds the rule of an Australian state. */
const australia = (state: keyof typeof AUSTRALIAN_STATES) =>
  knownFor(readHolidays(`${AUSTRALIA}${AUSTRALIAN_STATES[state]}`));

/**
 * Public holidays by region. Rules for the US, the UK and Canada give any year, as long as the law stays
 * as it is; Australia and India are lists for one year. Sources: OPM, GOV.UK, the Canada Labour Code page,
 * the labour standards of the provinces, the Fair Work Ombudsman, DoPT. Checked on 30 December 2026.
 * Victoria's Friday before the AFL Grand Final is missing until the 2027 fixture is published.
 */
export const REGIONS = [
  { value: "us", label: "United States, federal", list: unitedStates },
  {
    value: "gb-eng",
    label: "UK: England and Wales",
    list: unitedKingdom("england"),
  },
  { value: "gb-sct", label: "UK: Scotland", list: unitedKingdom("scotland") },
  {
    value: "gb-nir",
    label: "UK: Northern Ireland",
    list: unitedKingdom("ireland"),
  },
  { value: "ca", label: "Canada, federal", list: canada("federal") },
  { value: "ca-on", label: "Canada: Ontario", list: canada("ontario") },
  { value: "ca-qc", label: "Canada: Quebec", list: canada("quebec") },
  { value: "ca-bc", label: "Canada: British Columbia", list: canada("bc") },
  { value: "ca-ab", label: "Canada: Alberta", list: canada("alberta") },
  {
    value: "au-nsw",
    label: "Australia: New South Wales",
    list: australia("au-nsw"),
  },
  { value: "au-vic", label: "Australia: Victoria", list: australia("au-vic") },
  {
    value: "au-qld",
    label: "Australia: Queensland",
    list: australia("au-qld"),
  },
  {
    value: "au-wa",
    label: "Australia: Western Australia",
    list: australia("au-wa"),
  },
  {
    value: "au-sa",
    label: "Australia: South Australia",
    list: australia("au-sa"),
  },
  {
    value: "au-tas",
    label: "Australia: Tasmania",
    list: australia("au-tas"),
  },
  { value: "au-act", label: "Australia: ACT", list: australia("au-act") },
  {
    value: "au-nt",
    label: "Australia: Northern Territory",
    list: australia("au-nt"),
  },
] as const;

export type RegionId = (typeof REGIONS)[number]["value"];

/** Juneteenth and Canada's day in September are from 2021, so earlier years would be wrong. */
export const FIRST_RULE_YEAR = 2022;
export const LAST_RULE_YEAR = 2040;

/** Tells whether a value names a region. */
export const isRegion = (value: unknown): value is RegionId =>
  REGIONS.some((region) => region.value === value);

/** Tells whether the holidays of a region are known for a year. */
export const isYearKnown = (region: RegionId | "in", year: number): boolean =>
  region === "in" || region.startsWith("au")
    ? year === HOLIDAY_YEAR
    : year >= FIRST_RULE_YEAR && year <= LAST_RULE_YEAR;

/** Lists the public holidays of a region in a year, in order. "in" stands for central government offices in India. */
export const publicHolidays = (
  region: RegionId | "in",
  year: number,
): PublicHoliday[] => {
  if (!isYearKnown(region, year)) return [];
  const list =
    region === "in"
      ? knownFor(GAZETTED)
      : (REGIONS.find(({ value }) => value === region)?.list ?? unitedStates);
  // A New Year's Day on a Saturday is observed on the last day of the year before.
  return [...list(year), ...list(year + 1)]
    .filter(({ day }) => toIsoDate(day).startsWith(String(year)))
    .sort((a, b) => a.day - b.day);
};

/** Lists the holidays between two days, and the years in between for which none are known. */
export const holidaysBetween = (
  region: RegionId | "in",
  from: DayNumber,
  to: DayNumber,
): { holidays: PublicHoliday[]; missing: number[] } => {
  const first = Number(toIsoDate(from).slice(0, 4));
  const last = Number(toIsoDate(to).slice(0, 4));
  const years = Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, index) => first + index,
  );
  return {
    holidays: years
      .flatMap((year) => publicHolidays(region, year))
      .filter(({ day }) => day >= from && day <= to),
    missing: years.filter((year) => !isYearKnown(region, year)),
  };
};

/** Turns a public holiday into the month, date and name that a calendar needs. */
export const toHoliday = ({ day, name }: PublicHoliday): Holiday => {
  const [, month, date] = toIsoDate(day).split("-").map(Number);
  return { month, date, name };
};
