export const MAX_YEARS = 50;

export type SipRow = {
  year: number;
  monthly: number;
  invested: number;
  value: number;
};

export type SipAnswer = {
  invested: number;
  value: number;
  gain: number;
  rows: SipRow[];
};

/** Grows a monthly investment made at the start of each month, raised by a percentage every year. */
export const growSip = (
  monthly: number,
  yearlyPercent: number,
  years: number,
  stepUpPercent = 0,
): SipAnswer => {
  const rate = yearlyPercent / 1200;
  const rows: SipRow[] = [];
  let [value, invested, amount] = [0, 0, monthly];
  for (let year = 1; year <= years; year += 1) {
    for (let month = 0; month < 12; month += 1)
      value = (value + amount) * (1 + rate);
    invested += amount * 12;
    rows.push({ year, monthly: amount, invested, value });
    amount *= 1 + stepUpPercent / 100;
  }
  return { invested, value, gain: value - invested, rows };
};

/** Finds the first monthly amount that reaches a goal; growth is in proportion, so one trial is enough. */
export const sipForGoal = (
  goal: number,
  yearlyPercent: number,
  years: number,
  stepUpPercent = 0,
): number => goal / growSip(1, yearlyPercent, years, stepUpPercent).value;

/** Says what a future amount would buy at today's prices. */
export const inTodaysMoney = (
  value: number,
  inflationPercent: number,
  years: number,
): number => value / (1 + inflationPercent / 100) ** years;
