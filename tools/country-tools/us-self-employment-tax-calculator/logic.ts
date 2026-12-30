/** Most earnings that Social Security tax applies to, by tax year. Sources: 2026 Schedule SE; SSA notice of October 2026. */
export const WAGE_BASE = { 2026: 184_500, 2027: 192_300 } as const;

export type TaxYear = keyof typeof WAGE_BASE;

/** Share of profit that counts, which stands in for the half an employer would pay. */
const NET_EARNINGS_SHARE = 0.9235;
const SOCIAL_SECURITY_RATE = 0.124;
const MEDICARE_RATE = 0.029;
const ADDITIONAL_MEDICARE_RATE = 0.009;

/** Net earnings below this owe no self-employment tax. */
export const MIN_EARNINGS = 400;

/** Earnings above which the extra 0.9% Medicare tax starts, set by law and not raised for inflation. */
export const MEDICARE_THRESHOLDS = {
  single: 200_000,
  joint: 250_000,
  separate: 125_000,
} as const;

export type FilingStatus = keyof typeof MEDICARE_THRESHOLDS;

export type SelfEmploymentInput = {
  year: TaxYear;
  status: FilingStatus;
  /** Self-employment income less business expenses. */
  profit: number;
  /** Wages from a job, as on Form W-2. */
  wages: number;
  /** Spouse's wages; counts only towards the extra Medicare tax on a joint return. */
  spouseWages?: number;
};

export type SelfEmploymentResult = {
  /** Part of the profit the tax applies to. */
  netEarnings: number;
  /** Part of that still under the Social Security limit. */
  socialSecurityEarnings: number;
  socialSecurity: number;
  medicare: number;
  /** Self-employment tax as on Schedule SE, line 12. */
  selfEmploymentTax: number;
  /** Extra 0.9% on high earnings, as on Form 8959. */
  additionalMedicare: number;
  total: number;
  /** Half of the self-employment tax, taken off income when working out income tax. */
  deduction: number;
};

/** Works out US self-employment tax in the order of Schedule SE, then the extra Medicare tax of Form 8959. */
export const calculateSelfEmploymentTax = ({
  year,
  status,
  profit,
  wages,
  spouseWages = 0,
}: SelfEmploymentInput): SelfEmploymentResult => {
  const earnings = Math.max(0, profit) * NET_EARNINGS_SHARE;
  const netEarnings = earnings < MIN_EARNINGS ? 0 : earnings;
  const roomLeft = Math.max(0, WAGE_BASE[year] - wages);
  const socialSecurityEarnings = Math.min(netEarnings, roomLeft);
  const socialSecurity = socialSecurityEarnings * SOCIAL_SECURITY_RATE;
  const medicare = netEarnings * MEDICARE_RATE;
  const selfEmploymentTax = socialSecurity + medicare;
  const allWages = wages + (status === "joint" ? spouseWages : 0);
  const threshold = Math.max(0, MEDICARE_THRESHOLDS[status] - allWages);
  const additionalMedicare =
    Math.max(0, netEarnings - threshold) * ADDITIONAL_MEDICARE_RATE;
  return {
    netEarnings,
    socialSecurityEarnings,
    socialSecurity,
    medicare,
    selfEmploymentTax,
    additionalMedicare,
    total: selfEmploymentTax + additionalMedicare,
    deduction: selfEmploymentTax / 2,
  };
};
