export const FREQUENCIES = [
  { value: "1", label: "Yearly" },
  { value: "2", label: "Half-yearly" },
  { value: "4", label: "Quarterly" },
  { value: "12", label: "Monthly" },
  { value: "365", label: "Daily" },
  { value: "0", label: "Never (simple interest)" },
] as const;

export const MAX_MONTHS = 1200;

/** Returns what 1 grows to over some years; `perYear` of 0 means simple interest. */
export const growth = (
  yearlyPercent: number,
  perYear: number,
  years: number,
): number => {
  const rate = yearlyPercent / 100;
  return perYear === 0
    ? 1 + rate * years
    : (1 + rate / perYear) ** (perYear * years);
};

export type GrowthRow = {
  /** Years from the start; the last row may be part of a year. */
  years: number;
  paidIn: number;
  interest: number;
  balance: number;
};

export type GrowthAnswer = {
  balance: number;
  paidIn: number;
  interest: number;
  rows: GrowthRow[];
};

/** Grows a sum, with an optional amount added at the end of each month, and lists every year. */
export const growSavings = (
  principal: number,
  yearlyPercent: number,
  months: number,
  perYear: number,
  monthlyAddition = 0,
): GrowthAnswer => {
  const rows: GrowthRow[] = [];
  // What 1 added at each month's end has grown to so far.
  let additions = 0;
  for (let month = 1; month <= months; month += 1) {
    additions += growth(yearlyPercent, perYear, (month - 1) / 12);
    if (month % 12 && month !== months) continue;
    const balance =
      principal * growth(yearlyPercent, perYear, month / 12) +
      monthlyAddition * additions;
    const paidIn = principal + monthlyAddition * month;
    rows.push({
      years: month / 12,
      paidIn,
      interest: balance - paidIn,
      balance,
    });
  }
  const { balance, paidIn, interest } = rows[rows.length - 1];
  return { balance, paidIn, interest, rows };
};
