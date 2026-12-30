/**
 * National Pension System at a normal exit.
 *
 * Annuity shares and the ₹8 lakh and ₹12 lakh lines follow the exit rules changed in December 2025,
 * read in PFRDA's press release of 19 December 2025 and on npstrust.org.in on 30 December 2026. The 60%
 * that is free of tax is in Schedule II (Sl. No. 6) of the Income-tax Act, 2025.
 */
export type Sector = "private" | "government";

/** Least share of the savings that has to buy a pension. */
export const LEAST_ANNUITY: Readonly<Record<Sector, number>> = {
  private: 20,
  government: 40,
};
/** Up to this much, everything can be taken as money. */
export const ALL_AS_MONEY = 800_000;
/** Between the line above and this one, ₹6 lakh as money and the rest in units over 6 years is a second choice. */
export const MIDDLE_BAND = 1_200_000;
export const TAX_FREE_PERCENT = 60;

export type NpsPlan = {
  monthly: number;
  /** Rise in the monthly amount each year. */
  raise: number;
  balance: number;
  rate: number;
  years: number;
  annuityPercent: number;
  /** Yearly pension as a share of the money that buys it. */
  annuityRate: number;
};

export type NpsRow = { year: number; paid: number; balance: number };

/** Grows the savings and splits them into money and a monthly pension. */
export const planNps = (plan: NpsPlan) => {
  const rows: NpsRow[] = [];
  let [balance, paid, monthly] = [plan.balance, 0, plan.monthly];
  for (let year = 1; year <= plan.years; year += 1) {
    for (let month = 0; month < 12; month += 1)
      balance = (balance + monthly) * (1 + plan.rate / 1200);
    paid += monthly * 12;
    rows.push({ year, paid, balance });
    monthly *= 1 + plan.raise / 100;
  }
  const annuity = (balance * plan.annuityPercent) / 100;
  const lumpSum = balance - annuity;
  return {
    rows,
    paid,
    balance,
    annuity,
    lumpSum,
    taxed: Math.max(0, lumpSum - (balance * TAX_FREE_PERCENT) / 100),
    pension: (annuity * plan.annuityRate) / 1200,
  };
};
