import { shareOut } from "../_kit/share-out";

export type EqualSplit = {
  tip: number;
  total: number;
  /** What each person pays; the first few may pay a paisa more so it adds up. */
  shares: number[];
  /** Extra collected because shares were rounded up, on top of the tip. */
  extra: number;
};

/** Splits a bill equally after a tip worked out on the amount before tax, rounding shares up to a step if asked. */
export const splitEqually = (
  bill: number,
  tax: number,
  tipPercent: number,
  people: number,
  roundUpTo = 0,
): EqualSplit => {
  const tip = ((bill - tax) * tipPercent) / 100;
  const total = bill + tip;
  if (roundUpTo > 0) {
    // The nudge stops a share of exactly 250 from being pushed up to 260.
    const share = Math.ceil(total / people / roundUpTo - 1e-9) * roundUpTo;
    return {
      tip,
      total,
      shares: Array.from({ length: people }, () => share),
      extra: share * people - total,
    };
  }
  return {
    tip,
    total,
    shares: shareOut(
      total,
      Array.from({ length: people }, () => 1),
    ),
    extra: 0,
  };
};

export type OrderSplit = {
  subtotal: number;
  /** What each rupee of menu price came to, with the tip. */
  factor: number;
  tip: number;
  total: number;
  /** Menu price of what each person had, with their part of shared dishes. */
  had: number[];
  shares: number[];
};

/** Splits a bill by what each person ordered; tax, service charge, discount and a tip on the amount before tax follow in proportion. */
export const splitByOrder = (
  own: readonly number[],
  shared: number,
  bill: number,
  tipPercent: number,
  tax = 0,
): OrderSplit => {
  const had = own.map((amount) => amount + shared / own.length);
  const subtotal = had.reduce((sum, amount) => sum + amount, 0);
  const tip = ((bill - tax) * tipPercent) / 100;
  const total = bill + tip;
  return {
    subtotal,
    factor: subtotal > 0 ? total / subtotal : 0,
    tip,
    total,
    had,
    shares: shareOut(total, had),
  };
};
