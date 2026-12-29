import {
  FEDERAL,
  federalTax,
  OTHER_DEPENDENT_CREDIT,
  WAGE_BASE,
  type FilingStatus,
  type TaxYear,
} from "../_kit/us";

/** Paydays in a year for each way of being paid. */
export const FREQUENCIES = [
  { value: "weekly", label: "Every week", periods: 52 },
  { value: "biweekly", label: "Every two weeks", periods: 26 },
  { value: "semimonthly", label: "Twice a month", periods: 24 },
  { value: "monthly", label: "Every month", periods: 12 },
] as const;

export type Frequency = (typeof FREQUENCIES)[number]["value"];

/** Employee's share of Social Security and Medicare. Source: IRS Topic 751, checked December 29, 2026. */
export const SOCIAL_SECURITY_RATE = 0.062;
export const MEDICARE_RATE = 0.0145;
export const ADDITIONAL_MEDICARE_RATE = 0.009;
/** Pay in a year above which an employer takes the extra Medicare tax, whatever the filing status. */
export const ADDITIONAL_MEDICARE_FROM = 200_000;

export type PaycheckInput = {
  year: TaxYear;
  status: FilingStatus;
  periods: number;
  /** Pay before anything is taken off, for one payday. */
  gross: number;
  /** Share of gross that goes into a traditional 401(k), in percent. */
  retirementPercent: number;
  /** Health insurance and similar, taken before tax, per payday. */
  preTax: number;
  /** Anything taken after tax, per payday. */
  afterTax: number;
  /** The box in Step 2 of Form W-4, for two jobs with similar pay. */
  twoJobs: boolean;
  children: number;
  otherDependents: number;
  /** Deductions beyond the standard one, Step 4(b), for the year. */
  extraDeductions: number;
  /** Extra tax to withhold, Step 4(c), per payday. */
  extraWithholding: number;
  /** State income tax as a share of federal taxable pay, in percent. */
  statePercent: number;
  /** Local and other payroll taxes as a share of gross pay, in percent. */
  localPercent: number;
};

export type PayLines = {
  gross: number;
  retirement: number;
  preTax: number;
  federal: number;
  socialSecurity: number;
  medicare: number;
  state: number;
  local: number;
  afterTax: number;
  net: number;
};

export type PaycheckResult = {
  /** An ordinary paycheck early in the year. */
  paycheck: PayLines;
  /** The whole year, with the Social Security limit and the extra Medicare tax counted. */
  yearly: PayLines;
  /** Pay for the year that federal tax applies to, after the deductions. */
  taxable: number;
  /** Federal deduction built into the withholding. */
  deduction: number;
  credits: number;
  /** Payday on which Social Security stops, when pay reaches the limit. */
  socialSecurityEndsOn?: number;
};

/** Takes every deduction off gross pay. */
const withNet = (lines: Omit<PayLines, "net">): PayLines => ({
  ...lines,
  net:
    lines.gross -
    lines.retirement -
    lines.preTax -
    lines.federal -
    lines.socialSecurity -
    lines.medicare -
    lines.state -
    lines.local -
    lines.afterTax,
});

/**
 * Works out take-home pay. Federal tax follows the percentage method for automated payroll in
 * Publication 15-T (Worksheet 1A) for a Form W-4 from 2020 or later.
 */
export const calculatePaycheck = ({
  year,
  status,
  periods,
  gross,
  retirementPercent,
  preTax,
  afterTax,
  twoJobs,
  children,
  otherDependents,
  extraDeductions,
  extraWithholding,
  statePercent,
  localPercent,
}: PaycheckInput): PaycheckResult => {
  const retirement = (gross * retirementPercent) / 100;
  // Health cover under a cafeteria plan escapes both taxes; a 401(k) escapes income tax only.
  const payrollWages = Math.max(0, gross - preTax);
  const wages = Math.max(0, payrollWages - retirement);

  const scale = twoJobs ? 0.5 : 1;
  const deduction =
    FEDERAL[year].standardDeduction[status] * scale + extraDeductions;
  const taxable = Math.max(0, wages * periods - deduction);
  const credits =
    children * FEDERAL[year].childCredit +
    otherDependents * OTHER_DEPENDENT_CREDIT;
  const federal =
    Math.max(0, federalTax(taxable, year, status, scale) - credits) / periods +
    extraWithholding;

  const state = (wages * statePercent) / 100;
  const local = (gross * localPercent) / 100;
  const yearlyWages = payrollWages * periods;

  const shared = { gross, retirement, preTax, federal, state, local, afterTax };
  const paycheck = withNet({
    ...shared,
    socialSecurity:
      Math.min(payrollWages, WAGE_BASE[year]) * SOCIAL_SECURITY_RATE,
    medicare: payrollWages * MEDICARE_RATE,
  });
  const yearly = withNet({
    ...(Object.fromEntries(
      Object.entries(shared).map(([key, value]) => [key, value * periods]),
    ) as typeof shared),
    socialSecurity:
      Math.min(yearlyWages, WAGE_BASE[year]) * SOCIAL_SECURITY_RATE,
    medicare:
      yearlyWages * MEDICARE_RATE +
      Math.max(0, yearlyWages - ADDITIONAL_MEDICARE_FROM) *
        ADDITIONAL_MEDICARE_RATE,
  });
  return {
    paycheck,
    yearly,
    taxable,
    deduction,
    credits,
    socialSecurityEndsOn:
      yearlyWages > WAGE_BASE[year]
        ? Math.ceil(WAGE_BASE[year] / payrollWages)
        : undefined,
  };
};
