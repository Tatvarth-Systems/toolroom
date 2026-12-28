import { fifteenDays } from "../_kit/gratuity";
import {
  OLD_LIMITS,
  STANDARD_DEDUCTION,
  taxOn,
  type Regime,
} from "../_kit/income-tax";
import { pfMonth, type PfBase } from "../_kit/provident-fund";

/** An employer's PF, NPS and superannuation money above this in a year is taxed (Income-tax Act, 2025, section 17). */
const EMPLOYER_FUND_LIMIT = 750_000;

/** One offer as typed; amounts are for a year unless named otherwise. */
export type Offer = {
  ctc: number;
  /** Bonus or variable pay inside the CTC. */
  variable: number;
  basicPercent: number;
  pf: PfBase | "none";
  /** Whether the CTC counts a yearly share for gratuity. */
  gratuity: boolean;
  /** Insurance and other costs inside the CTC that never reach the bank. */
  otherCosts: number;
};

/** What stays the same whichever offer is taken. */
export type Situation = {
  regime: Regime;
  /** Old regime deductions besides PF, profession tax and the standard deduction. */
  deductions: number;
  professionTax: number;
  /** Cut from the pay every month, such as ESI or a meal card. */
  monthlyCuts: number;
};

export type InHand = {
  basic: number;
  /** Yearly amounts. */
  employerPf: number;
  gratuity: number;
  gross: number;
  employeePf: number;
  taxable: number;
  tax: number;
  /** An ordinary month without the variable pay. */
  monthlyGross: number;
  monthlyPf: number;
  monthlyTax: number;
  monthly: number;
  /** Variable pay after the tax it adds. */
  variableAfterTax: number;
  yearly: number;
};

/** Works out what an offer pays into the bank; undefined when the CTC can't hold its own parts. */
export const inHand = (
  offer: Offer,
  situation: Situation,
): InHand | undefined => {
  const basic = ((offer.ctc - offer.variable) * offer.basicPercent) / 100 / 12;
  const pf =
    offer.pf === "none"
      ? 0
      : pfMonth(basic, { base: offer.pf, pensionMember: false }).employee;
  const employerPf = pf * 12;
  const gratuity = offer.gratuity ? fifteenDays(basic) : 0;
  const gross = offer.ctc - employerPf - gratuity - offer.otherCosts;
  if (gross - offer.variable < basic * 12) return undefined;

  /** Takes the regime's deductions off a year's pay. */
  const taxable = (pay: number) =>
    Math.max(
      0,
      pay +
        Math.max(0, employerPf - EMPLOYER_FUND_LIMIT) -
        STANDARD_DEDUCTION[situation.regime] -
        (situation.regime === "old"
          ? Math.min(employerPf, OLD_LIMITS.savings) +
            Math.min(situation.professionTax, OLD_LIMITS.professionTax) +
            situation.deductions
          : 0),
    );
  const tax = taxOn(taxable(gross), situation.regime).total;
  const fixedTax = taxOn(
    taxable(gross - offer.variable),
    situation.regime,
  ).total;
  const monthlyGross = (gross - offer.variable) / 12;
  const monthlyTax = fixedTax / 12;
  const monthly =
    monthlyGross -
    pf -
    monthlyTax -
    situation.professionTax / 12 -
    situation.monthlyCuts;
  const variableAfterTax = offer.variable - (tax - fixedTax);
  return {
    basic,
    employerPf,
    gratuity,
    gross,
    employeePf: employerPf,
    taxable: taxable(gross),
    tax,
    monthlyGross,
    monthlyPf: pf,
    monthlyTax,
    monthly,
    variableAfterTax,
    yearly: monthly * 12 + variableAfterTax,
  };
};
