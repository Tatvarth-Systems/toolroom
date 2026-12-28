/**
 * House rent allowance under Schedule III (Sl. No. 11) of the Income-tax Act, 2025.
 *
 * The least-of-three rule and the city list are rule 279 of the Income-tax Rules, 2026 (G.S.R.
 * 198(E), 20 March 2026), read on a site that reprints the rules and matched against KPMG's summary.
 * Checked on 28 December 2026.
 */
export const HALF_CITIES = [
  "Mumbai",
  "Kolkata",
  "Delhi",
  "Chennai",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Bengaluru",
] as const;

/** Yearly rent above which the landlord's PAN goes on Form 124 (rule 205). */
export const LANDLORD_PAN_LIMIT = 100_000;

/** Months in a row with the same pay, rent and city. Amounts are monthly. */
export type Stretch = {
  months: number;
  /** Basic pay, and dearness allowance when the terms of employment provide for it. */
  salary: number;
  hra: number;
  rent: number;
  halfCity: boolean;
};

export type StretchResult = {
  received: number;
  overTenth: number;
  share: number;
  exempt: number;
  /** Which of the three amounts was the smallest. */
  decidedBy: "received" | "overTenth" | "share";
};

/** Finds the tax-free part of the allowance for one stretch of months. */
export const exemptPart = (stretch: Stretch): StretchResult => {
  const { months, salary, hra, rent, halfCity } = stretch;
  const received = hra * months;
  const overTenth = Math.max(0, rent - salary / 10) * months;
  const share = ((salary * (halfCity ? 50 : 40)) / 100) * months;
  const exempt = Math.min(received, overTenth, share);
  return {
    received,
    overTenth,
    share,
    exempt,
    decidedBy:
      exempt === overTenth
        ? "overTenth"
        : exempt === received
          ? "received"
          : "share",
  };
};

/** Finds the monthly rent above which paying more adds nothing to the exemption. */
export const usefulRent = ({ salary, hra, halfCity }: Stretch): number =>
  Math.min(hra, (salary * (halfCity ? 50 : 40)) / 100) + salary / 10;

/** Adds up the year. */
export const wholeYear = (stretches: readonly Stretch[]) => {
  const parts = stretches.map(exemptPart);
  const sum = (pick: (index: number) => number) =>
    stretches.reduce((total, _, index) => total + pick(index), 0);
  const received = sum((index) => parts[index].received);
  const exempt = sum((index) => parts[index].exempt);
  return {
    parts,
    months: sum((index) => stretches[index].months),
    rent: sum((index) => stretches[index].rent * stretches[index].months),
    received,
    exempt,
    taxable: received - exempt,
  };
};
