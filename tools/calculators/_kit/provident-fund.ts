/**
 * Provident fund and pension rules since 17 September 2026.
 *
 * Wage ceiling: Ministry of Labour notification S.O. 5109(E) of 17 September 2026. Rates, rounding
 * and the pension share: the FAQs on the new ceiling. Interest for 2025-26: EPFO circulars of July
 * 2026. Checked on 28 December 2026.
 */
export const PF_CEILING = 25_000;
export const PF_PERCENT = 12;
export const PENSION_PERCENT = 8.33;
/** Yearly interest for 2025-26, the last rate declared. */
export const PF_INTEREST = 8.25;
/** Own contributions in a year above which their interest is taxed (Income-tax Act, 2025, Schedule II, Sl. No. 4). */
export const TAXED_ABOVE = 250_000;

/** Whether PF is taken on pay up to the ceiling or on all of the basic pay. */
export type PfBase = "ceiling" | "full";

export type PfMonth = {
  /** Pay the 12% is worked out on. */
  wages: number;
  employee: number;
  voluntary: number;
  /** Employer's share that goes to the pension scheme, not to the balance. */
  pension: number;
  employer: number;
};

/** Splits one month's contributions, each rounded to the rupee. */
export const pfMonth = (
  basic: number,
  {
    base,
    pensionMember,
    voluntaryPercent = 0,
  }: { base: PfBase; pensionMember: boolean; voluntaryPercent?: number },
): PfMonth => {
  const wages = base === "full" ? basic : Math.min(basic, PF_CEILING);
  const share = Math.round((wages * PF_PERCENT) / 100);
  const pension = pensionMember
    ? Math.round((Math.min(wages, PF_CEILING) * PENSION_PERCENT) / 100)
    : 0;
  return {
    wages,
    employee: share,
    voluntary: Math.round((basic * voluntaryPercent) / 100),
    pension,
    employer: share - pension,
  };
};
