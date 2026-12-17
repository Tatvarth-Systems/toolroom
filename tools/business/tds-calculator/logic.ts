import { roundTo } from "@/lib/money";

import type { Payee, TdsRule } from "./rules";

export type TdsInput = {
  rule: TdsRule;
  payee: Payee;
  hasPan: boolean;
  /** This payment before GST; one month's rent for rent. */
  amount?: number;
  /** Paid to the same person earlier in the tax year, before GST. */
  earlier: number;
  /** TDS already taken from those earlier payments. */
  alreadyDeducted: number;
  /** Months of rent being paid or covered. */
  months: number;
  /** Rate on the payee's lower-deduction certificate, if there is one. */
  certificateRate?: number;
};

export type TdsResult = {
  /** True when the limit is passed and tax has to be deducted. */
  due: boolean;
  rate: number;
  /** Set when the missing PAN pushed the rate up. */
  raisedForNoPan: boolean;
  /** The payment now being made, before GST. */
  payment: number;
  /** What the tax is worked out on. */
  taxable: number;
  /** Part of `taxable` that was paid earlier in the year without enough TDS. */
  taxableEarlier: number;
  /** Tax on `taxable` before taking off what was already deducted. */
  taxOnTotal: number;
  tds: number;
  /** One line saying why tax is or isn't due. */
  reason: string;
};

/** Limit that applies to this payee; individuals and HUFs with a PAN sometimes get a higher one. */
const limitFor = ({ rule, payee, hasPan }: TdsInput): number =>
  payee === "individual" && hasPan
    ? (rule.individualLimit ?? rule.limit)
    : rule.limit;

/** Picks the rate: certificate, then the Act's rate, raised when there is no PAN. A certificate needs a valid PAN. */
const rateFor = ({
  rule,
  payee,
  hasPan,
  certificateRate,
}: TdsInput): number => {
  const normal = rule.rate[payee];
  return hasPan
    ? (certificateRate ?? normal)
    : Math.max(normal, rule.noPanRate);
};

/** Says what the tax is charged on, and how much of it belongs to earlier payments. */
const taxableFor = (
  input: TdsInput,
  amount: number,
): { taxable: number; taxableEarlier: number; reason: string } => {
  const { rule, earlier, months } = input;
  const limit = limitFor(input);
  const none = { taxable: 0, taxableEarlier: 0 };
  const total = amount + earlier;

  if (rule.basis === "rent") {
    return amount > limit
      ? {
          taxable: amount * months,
          taxableEarlier: 0,
          reason: "The rent is over ₹50,000 a month.",
        }
      : { ...none, reason: "The rent is within ₹50,000 a month." };
  }
  if (rule.basis === "property") {
    return amount >= limit
      ? {
          taxable: amount,
          taxableEarlier: 0,
          reason: "The property is worth ₹50 lakh or more.",
        }
      : { ...none, reason: "The property is worth less than ₹50 lakh." };
  }
  if (rule.basis === "excess") {
    const taxable = Math.max(0, total - limit);
    return taxable > 0
      ? {
          taxable,
          taxableEarlier: Math.max(0, earlier - limit),
          reason: "Purchases this year are over ₹50 lakh.",
        }
      : { ...none, reason: "Purchases this year are within ₹50 lakh." };
  }
  if (total > limit) {
    return {
      taxable: total,
      taxableEarlier: earlier,
      reason:
        limit === 0
          ? "There is no limit for this payment, so TDS applies from the first rupee."
          : "The year's total is over the limit, so TDS applies to all of it.",
    };
  }
  if (rule.singleLimit !== undefined && amount > rule.singleLimit) {
    return {
      taxable: amount,
      taxableEarlier: 0,
      reason: "This one bill is over the single-payment limit.",
    };
  }
  return { ...none, reason: "The year's total is within the limit." };
};

/** Works out the TDS on a payment, catching up on earlier payments once the yearly limit is passed. */
export const calculateTds = (input: TdsInput): TdsResult | undefined => {
  const { rule, amount, months, payee } = input;
  if (amount === undefined) return undefined;

  const rate = rateFor(input);
  const { taxable, taxableEarlier, reason } = taxableFor(input, amount);
  const payment = rule.basis === "rent" ? amount * months : amount;
  const taxOnTotal = roundTo((taxable * rate) / 100);
  const credit = taxableEarlier > 0 ? input.alreadyDeducted : 0;
  let tds = Math.max(0, Math.round(roundTo(taxOnTotal - credit)));
  // Section 397(2)(e): without a PAN, a tenant's TDS can't be more than the last month's rent.
  if (rule.id === "rent-individual" && !input.hasPan) {
    tds = Math.min(tds, Math.round(amount));
  }
  return {
    due: taxable > 0,
    rate,
    raisedForNoPan: !input.hasPan && rate > rule.rate[payee],
    payment,
    taxable,
    taxableEarlier,
    taxOnTotal,
    tds,
    reason,
  };
};
