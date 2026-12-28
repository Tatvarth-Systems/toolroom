import {
  OLD_LIMITS,
  STANDARD_DEDUCTION,
  taxOn,
  type AgeBand,
  type Regime,
  type TaxBill,
} from "../_kit/income-tax";

/** A year's figures as typed; blanks arrive as 0. */
export type TaxInput = {
  salary: number;
  otherIncome: number;
  age: AgeBand;
  /** Yearly basic pay and dearness allowance; only the employer's NPS share needs it. */
  basic: number;
  /** Employer's NPS share, which is part of the salary above. */
  employerNps: number;
  hra: number;
  savings: number;
  health: number;
  ownNps: number;
  homeLoan: number;
  professionTax: number;
  others: number;
};

export type Deduction = {
  label: string;
  amount: number;
  /** What was typed, when the law allows less. */
  asked?: number;
};

export type RegimeResult = {
  regime: Regime;
  gross: number;
  deductions: readonly Deduction[];
  bill: TaxBill;
};

/** Keeps a deduction within its limit and remembers what was asked. */
const limit = (label: string, asked: number, most: number): Deduction => ({
  label,
  amount: Math.min(asked, most),
  ...(asked > most && { asked }),
});

/** Lists the deductions a regime allows, without the empty ones. */
const deductionsFor = (input: TaxInput, regime: Regime): Deduction[] =>
  [
    limit(
      "Standard deduction",
      STANDARD_DEDUCTION[regime],
      Math.min(input.salary, STANDARD_DEDUCTION[regime]),
    ),
    limit(
      "Employer's NPS share",
      input.employerNps,
      (input.basic * (regime === "new" ? 14 : 10)) / 100,
    ),
    ...(regime === "old"
      ? [
          limit("HRA exemption", input.hra, input.salary),
          limit(
            "Profession tax",
            input.professionTax,
            OLD_LIMITS.professionTax,
          ),
          limit("Home loan interest", input.homeLoan, OLD_LIMITS.homeLoan),
          limit("PF, PPF, ELSS and similar", input.savings, OLD_LIMITS.savings),
          limit("Health insurance", input.health, OLD_LIMITS.health),
          limit("Your own NPS", input.ownNps, OLD_LIMITS.ownNps),
          limit("Other deductions", input.others, Infinity),
        ]
      : []),
  ]
    // The standard deduction is never "asked for", so a small salary is no warning.
    .map(({ asked, ...rest }, index) =>
      index && asked ? { ...rest, asked } : rest,
    )
    .filter(({ amount, ...rest }) => amount > 0 || "asked" in rest);

/** Works out the tax under one regime. */
export const underRegime = (input: TaxInput, regime: Regime): RegimeResult => {
  const gross = input.salary + input.otherIncome;
  const deductions = deductionsFor(input, regime);
  const total = deductions.reduce((sum, { amount }) => sum + amount, 0);
  return {
    regime,
    gross,
    deductions,
    bill: taxOn(gross - total, regime, input.age),
  };
};

/**
 * Finds the total of old regime deductions, apart from the standard one, at which both regimes cost
 * the same; undefined when the old regime can't win by deductions because the new tax is nil.
 */
export const breakEven = (input: TaxInput): number | undefined => {
  const target = underRegime(input, "new").bill.total;
  if (target === 0) return undefined;
  const start =
    input.salary +
    input.otherIncome -
    Math.min(input.salary, STANDARD_DEDUCTION.old);
  if (taxOn(start, "old", input.age).total <= target) return 0;
  let [low, high] = [0, start];
  while (high - low > 1) {
    const middle = (low + high) / 2;
    if (taxOn(start - middle, "old", input.age).total <= target) high = middle;
    else low = middle;
  }
  return Math.ceil(high / 100) * 100;
};
