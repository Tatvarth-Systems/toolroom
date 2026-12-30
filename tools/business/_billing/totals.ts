import {
  currencyLocale,
  formatMoney,
  formatNumber,
  readNumber,
  roundTo,
} from "@/lib/money";

import type { BillingDraft, BillingLine } from "./types";

/** Returns how many decimals a currency has: two for most, none for yen, three for Kuwaiti dinars. */
export const decimalsOf = (currency: string): number =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits ?? 2;

/** Writes an amount with the currency's own decimals but no symbol, for table columns. */
export const amountIn = (value: number, currency: string): string => {
  const digits = decimalsOf(currency);
  return new Intl.NumberFormat(currencyLocale(currency), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value === 0 ? 0 : value);
};

/** Writes the price of one unit, keeping the extra decimals small prices are quoted with, such as 0.125. */
export const unitPrice = (value: number, currency: string): string =>
  new Intl.NumberFormat(currencyLocale(currency), {
    minimumFractionDigits: decimalsOf(currency),
    maximumFractionDigits: 4,
  }).format(value === 0 ? 0 : value);

/** Writes money with its symbol and all of its decimals. */
export const moneyIn = (value: number, currency: string): string =>
  formatMoney(value, currency, { fixed: true });

/** Writes a quantity or rate with the digit grouping of a currency's home. */
export const plainNumber = (value: number, currency: string): string =>
  formatNumber(value, 4, currencyLocale(currency));

/** Reads a line's figures; a blank quantity counts as one, because a single item needs no number. */
export const readBillingLine = (line: BillingLine) => ({
  quantity: readNumber(line.quantity),
  rate: readNumber(line.rate),
  tax: readNumber(line.tax, { max: 100 }),
  tax2: readNumber(line.tax2, { max: 100 }),
});

/** Tax at one rate, added up over every line that has it. */
export type TaxRow = {
  name: string;
  rate: number;
  /** Amount the tax is worked out on. */
  base: number;
  amount: number;
};

export type BillingTotals = {
  /** Amount of each line as printed: with tax in it when prices include tax. */
  lines: readonly number[];
  subtotal: number;
  discount: number;
  taxes: readonly TaxRow[];
  total: number;
  paid: number;
  balance: number;
  deposit: number;
};

/** Says whether a second tax is in use. */
export const hasSecondTax = (draft: BillingDraft): boolean =>
  draft.taxMode === "tax" && draft.taxName2.trim() !== "";

/**
 * Adds up a document. The discount is shared over the lines before tax. Tax is worked out on the sum
 * of the lines with the same rates and rounded once, so it doesn't drift by a cent on long invoices.
 */
export const computeBilling = (draft: BillingDraft): BillingTotals => {
  const decimals = decimalsOf(draft.currency);
  /** Rounds to the smallest coin of the currency. */
  const round = (value: number): number => roundTo(value, decimals);
  const taxed = draft.taxMode === "tax";
  const second = hasSecondTax(draft);

  const groups = new Map<
    string,
    { tax: number; tax2: number; amount: number }
  >();
  const lines = draft.lines.map((line) => {
    const read = readBillingLine(line);
    const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
    const amount = round(quantity * (read.rate.value ?? 0));
    const tax = taxed ? (read.tax.value ?? 0) : 0;
    const tax2 = second ? (read.tax2.value ?? 0) : 0;
    const key = `${tax}|${tax2}`;
    const group = groups.get(key) ?? { tax, tax2, amount: 0 };
    groups.set(key, { ...group, amount: round(group.amount + amount) });
    return amount;
  });
  const subtotal = round(lines.reduce((sum, amount) => sum + amount, 0));

  const typed = readNumber(
    draft.discount,
    draft.discountKind === "percent" ? { max: 100 } : {},
  ).value;
  const discount = Math.min(
    subtotal,
    round(
      draft.discountKind === "percent"
        ? (subtotal * (typed ?? 0)) / 100
        : (typed ?? 0),
    ),
  );

  const rows = new Map<string, TaxRow>();
  /** Adds tax to the row with the same name and rate. */
  const addTax = (name: string, rate: number, base: number, amount: number) => {
    const key = `${name}|${rate}`;
    const row = rows.get(key) ?? { name, rate, base: 0, amount: 0 };
    rows.set(key, {
      ...row,
      base: round(row.base + base),
      amount: round(row.amount + amount),
    });
  };

  let left = discount;
  let added = 0;
  const shares = [...groups.values()];
  shares.forEach((group, index) => {
    // The last group takes what rounding leaves over, so that the shares add up to the discount.
    const share =
      index === shares.length - 1
        ? left
        : round(subtotal > 0 ? (discount * group.amount) / subtotal : 0);
    left = round(left - share);
    const amount = round(group.amount - share);
    if (!taxed) return;
    const whole = 1 + (group.tax + group.tax2) / 100;
    const net = draft.pricesIncludeTax ? amount / whole : amount;
    const first = round((net * group.tax) / 100);
    // With prices that include tax, the parts must add up to the price again.
    const other =
      draft.pricesIncludeTax && second
        ? round(amount - round(net) - first)
        : round((net * group.tax2) / 100);
    const base = draft.pricesIncludeTax
      ? round(amount - first - other)
      : amount;
    addTax(draft.taxName.trim() || "Tax", group.tax, base, first);
    if (second) addTax(draft.taxName2.trim(), group.tax2, base, other);
    if (!draft.pricesIncludeTax) added = round(added + first + other);
  });

  const total = round(subtotal - discount + added);
  const paid = readNumber(draft.paid).value ?? 0;
  const deposit = readNumber(draft.deposit, { max: 100 }).value ?? 0;
  return {
    lines,
    subtotal,
    discount,
    taxes: [...rows.values()].filter((row) => row.rate > 0),
    total,
    paid,
    balance: round(total - paid),
    deposit: round((total * deposit) / 100),
  };
};
