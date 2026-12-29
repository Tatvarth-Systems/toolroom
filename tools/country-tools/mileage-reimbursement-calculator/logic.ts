import { parseDay, type DayNumber } from "@/lib/dates";
import { roundTo } from "@/lib/money";

/** What a trip was for; each has its own IRS rate. */
export const PURPOSES = [
  { value: "business", label: "Business" },
  { value: "medical", label: "Medical" },
  { value: "charity", label: "Charity" },
  { value: "moving", label: "Military move" },
] as const;

export type Purpose = (typeof PURPOSES)[number]["value"];

type RatePeriod = {
  from: string;
  to: string;
  /** Cents per mile. */
  business: number;
  medical: number;
};

/** Cents per mile for charity work, fixed by law. */
const CHARITY = 14;

/** IRS standard mileage rates, newest first. Sources: IRS rate table and Notice 2027-02, checked December 29, 2026. */
export const RATE_PERIODS: readonly RatePeriod[] = [
  { from: "2027-01-01", to: "2027-12-31", business: 76.5, medical: 22.5 },
  { from: "2026-07-01", to: "2026-12-31", business: 76, medical: 23.5 },
  { from: "2026-01-01", to: "2026-06-30", business: 72.5, medical: 20.5 },
  { from: "2025-01-01", to: "2025-12-31", business: 70, medical: 21 },
  { from: "2024-01-01", to: "2024-12-31", business: 67, medical: 21 },
];

/** Finds the IRS rate in cents per mile for a trip on a day; undefined outside the years listed. */
export const irsRate = (
  day: DayNumber,
  purpose: Purpose,
): number | undefined => {
  const period = RATE_PERIODS.find(
    ({ from, to }) => day >= parseDay(from)! && day <= parseDay(to)!,
  );
  if (!period) return undefined;
  if (purpose === "charity") return CHARITY;
  // A move by active-duty military has the same rate as medical trips.
  return purpose === "business" ? period.business : period.medical;
};

export type Trip = {
  day: DayNumber;
  purpose: Purpose;
  miles: number;
  note: string;
};

export type PaidTrip = Trip & { rate: number; amount: number };

export type RateGroup = {
  purpose: Purpose;
  rate: number;
  miles: number;
  amount: number;
};

export type MileageResult = {
  /** Trips with a rate, oldest first. */
  trips: PaidTrip[];
  groups: RateGroup[];
  miles: number;
  total: number;
  /** Trips on days without a known rate. */
  unknown: number;
  /** What the IRS rates would give for the same business trips, to compare with an employer's own rate. */
  businessAtIrs: number;
  businessPaid: number;
};

/** Prices every trip at the IRS rate of its day, or business trips at the employer's own rate in cents. */
export const calculateMileage = (
  trips: readonly Trip[],
  ownRate?: number,
): MileageResult => {
  const paid: PaidTrip[] = [];
  let businessAtIrs = 0;
  let unknown = 0;
  for (const trip of trips.toSorted((a, b) => a.day - b.day)) {
    const official = irsRate(trip.day, trip.purpose);
    const business = trip.purpose === "business";
    const rate = business ? (ownRate ?? official) : official;
    if (rate === undefined) {
      unknown += 1;
      continue;
    }
    paid.push({ ...trip, rate, amount: roundTo((trip.miles * rate) / 100) });
    if (business && official !== undefined)
      businessAtIrs = roundTo(
        businessAtIrs + roundTo((trip.miles * official) / 100),
      );
  }

  const groups: RateGroup[] = [];
  for (const { purpose, rate, miles, amount } of paid) {
    const group = groups.find(
      (item) => item.purpose === purpose && item.rate === rate,
    );
    if (group) {
      group.miles = roundTo(group.miles + miles, 4);
      group.amount = roundTo(group.amount + amount);
    } else groups.push({ purpose, rate, miles, amount });
  }
  return {
    trips: paid,
    groups,
    miles: roundTo(
      groups.reduce((sum, group) => sum + group.miles, 0),
      4,
    ),
    total: roundTo(groups.reduce((sum, group) => sum + group.amount, 0)),
    unknown,
    businessAtIrs,
    businessPaid: roundTo(
      groups
        .filter(({ purpose }) => purpose === "business")
        .reduce((sum, group) => sum + group.amount, 0),
    ),
  };
};
