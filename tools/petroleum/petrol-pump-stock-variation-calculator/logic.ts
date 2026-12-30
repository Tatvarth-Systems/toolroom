/**
 * Marketing Discipline Guidelines 2024 of the public sector oil companies (version 1 of 24 October
 * 2024), 5.1.11 and annexure 9: 4% of tank stock, and handling losses on the quantity sold, with a
 * lower rate beyond an annual average of 600 KL. Read in Indian Oil's copy on 2026-12-30.
 */
export const STOCK_PERCENT = 4;
export const YEARLY_LIMIT = 600;
export const PRODUCTS = [
  { value: "ms", label: "Petrol (MS)", rates: [0.75, 0.6] },
  { value: "hsd", label: "Diesel (HSD)", rates: [0.25, 0.2] },
] as const;

export type Check = {
  /** All volumes in litres. */
  opening: number;
  receipts: number;
  metered: number;
  /** Product drawn for testing and poured back, which the meters count. */
  returned: number;
  closing: number;
  days: number;
  /** Shrinkage or temperature allowance in percent of the receipts. */
  shrinkage: number;
  rates: readonly [number, number];
};

/** Compares the stock by the book with the stock by dip, and finds the limits around it. */
export const checkStock = ({
  opening,
  receipts,
  metered,
  returned,
  closing,
  days,
  shrinkage,
  rates,
}: Check) => {
  const sold = metered - returned;
  const shrunk = (receipts * shrinkage) / 100;
  const book = opening + receipts - shrunk - sold;
  const limit = (YEARLY_LIMIT * 1000 * days) / 365;
  const lower = Math.max(sold, 0);
  const handling =
    (Math.min(lower, limit) * rates[0] +
      Math.max(0, lower - limit) * rates[1]) /
    100;
  const tolerance = (closing * STOCK_PERCENT) / 100;
  const variation = closing - book;
  return {
    sold,
    shrunk,
    book,
    limit,
    handling,
    tolerance,
    variation,
    /** The most that may be missing, and the most that may be over. */
    least: -(tolerance + handling),
    most: tolerance,
    verdict: (variation > tolerance
      ? "over"
      : variation < -(tolerance + handling)
        ? "short"
        : "within") as "over" | "short" | "within",
  };
};
