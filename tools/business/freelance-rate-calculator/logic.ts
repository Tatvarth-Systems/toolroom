/** GST on most freelance services, in percent. */
export const SERVICE_GST = 18;

/** Yearly billing above which a service business must register for GST in most states (section 22, CGST Act). */
export const GST_LIMIT = 2_000_000;

const WEEKS_IN_YEAR = 52;

export type RateInput = {
  /** Money wanted in hand each month, after tax and work costs. */
  takeHome: number;
  /** Software, internet, co-working, accountant and so on, per year. */
  yearlyCosts: number;
  /** Income tax as a share of profit, in percent. */
  taxRate: number;
  /** Extra on top for slow months and late payers, in percent. */
  cushion: number;
  weeksOff: number;
  daysPerWeek: number;
  /** Hours a day a client pays for. */
  hoursPerDay: number;
};

export type RateResult = {
  yearlyTakeHome: number;
  tax: number;
  cushionAmount: number;
  /** What must be billed in a year, before GST. */
  billing: number;
  workingDays: number;
  hours: number;
  hourly: number;
  daily: number;
  monthly: number;
};

/** Works back from take-home pay to the rate to charge; undefined when there are no hours to bill. */
export const calculateRate = (input: RateInput): RateResult | undefined => {
  const workingDays = (WEEKS_IN_YEAR - input.weeksOff) * input.daysPerWeek;
  const hours = workingDays * input.hoursPerDay;
  if (hours <= 0 || input.taxRate >= 100) return undefined;
  const yearlyTakeHome = input.takeHome * 12;
  const beforeTax = yearlyTakeHome / (1 - input.taxRate / 100);
  const needed = beforeTax + input.yearlyCosts;
  const cushionAmount = (needed * input.cushion) / 100;
  const billing = needed + cushionAmount;
  return {
    yearlyTakeHome,
    tax: beforeTax - yearlyTakeHome,
    cushionAmount,
    billing,
    workingDays,
    hours,
    hourly: billing / hours,
    daily: billing / workingDays,
    monthly: billing / 12,
  };
};
