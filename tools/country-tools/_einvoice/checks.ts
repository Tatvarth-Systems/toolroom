import type { Check } from "@/components/tool/check-list";
import { roundTo } from "@/lib/money";
import { moneyIn } from "@/tools/business/_billing/totals";

import { checkIban } from "../_kit/iban";
import { checkVatNumber } from "../eu-vat-number-validator/logic";
import { formatName, isWithoutItems, type EInvoice, type ELine } from "./model";

/** Difference that rounding alone can cause on one sum. */
const CENT = 0.011;

/** Adds up numbers without the noise of binary fractions. */
const sum = (values: readonly (number | undefined)[]): number =>
  roundTo(values.reduce<number>((total, value) => total + (value ?? 0), 0));

/** Works out what a line should come to from its quantity, price, discounts and charges. */
const lineAmount = (line: ELine): number | undefined =>
  line.quantity === undefined || line.price === undefined
    ? undefined
    : roundTo(
        (line.quantity * line.price) / (line.priceBase || 1) +
          line.adjustments.reduce(
            (total, item) => total + (item.charge ? 1 : -1) * item.amount,
            0,
          ),
      );

/** Returns a currency that can be used for formatting, whatever the file says. */
export const safeCurrency = (currency: string): string =>
  /^[A-Z]{3}$/.test(currency) ? currency : "EUR";

/** Goes through the sums of an invoice again and lists the ones that don't add up. */
const findWrongSums = (invoice: EInvoice): string[] => {
  const { totals, lines, taxes } = invoice;
  /** Writes money in the currency of the invoice. */
  const money = (value: number): string =>
    moneyIn(value, safeCurrency(invoice.currency));
  /** Compares a figure on the invoice with what it should be. */
  const compare = (
    what: string,
    found: number | undefined,
    expected: number | undefined,
    slack = CENT,
  ): string | false =>
    found !== undefined &&
    expected !== undefined &&
    Math.abs(found - expected) > slack &&
    `${what} should be ${money(expected)}, but the invoice says ${money(found)}.`;
  // Lines of the extension can hold lines of their own, which would be counted twice here.
  const nested = /extension|extended/i.test(invoice.profile);
  return [
    ...lines.map((line, index) =>
      compare(
        `Item ${line.id || index + 1}`,
        line.net,
        lineAmount(line),
        // Quantities and prices with many decimals are rounded in different ways.
        0.021,
      ),
    ),
    !nested &&
      lines.length > 0 &&
      compare(
        "The total of the items",
        totals.lines,
        sum(lines.map(({ net }) => net)),
      ),
    totals.lines !== undefined &&
      compare(
        "The total before VAT",
        totals.net,
        sum([totals.lines, -(totals.allowances ?? 0), totals.charges]),
      ),
    ...taxes.map((tax) =>
      compare(
        `VAT at ${tax.rate ?? 0}%`,
        tax.amount,
        tax.base === undefined
          ? undefined
          : roundTo((tax.base * (tax.rate ?? 0)) / 100),
        // Some programs round the VAT of each item, which the standard allows for within limits.
        Math.max(CENT, lines.length * 0.01),
      ),
    ),
    taxes.length > 0 &&
      compare("The total VAT", totals.tax, sum(taxes.map((tax) => tax.amount))),
    totals.net !== undefined &&
      compare(
        "The total with VAT",
        totals.gross,
        sum([totals.net, totals.tax]),
      ),
    totals.gross !== undefined &&
      !nested &&
      compare(
        "The amount to pay",
        totals.due,
        sum([totals.gross, -(totals.paid ?? 0), totals.rounding]),
      ),
  ].filter((problem): problem is string => Boolean(problem));
};

/** Checks what a person would look at before paying: the basics, the sums and the bank account. */
export const checkInvoice = (invoice: EInvoice): Check[] => {
  const missing = [
    !invoice.number && "invoice number",
    !invoice.date && "date",
    !invoice.seller.name && "name of the seller",
    !invoice.buyer.name && "name of the buyer",
    !invoice.seller.vatId &&
      !invoice.seller.taxNumber &&
      "VAT or tax number of the seller",
    invoice.totals.due === undefined && "amount to pay",
  ].filter(Boolean);
  const wrong = findWrongSums(invoice);
  const badIbans = invoice.accounts.filter(
    // Accounts outside the IBAN system have other numbers.
    ({ iban }) => /^[A-Z]{2}\d\d/i.test(iban) && !checkIban(iban).valid,
  );
  const goodIban = invoice.accounts.some(({ iban }) => checkIban(iban).valid);
  const vat = invoice.seller.vatId && checkVatNumber(invoice.seller.vatId);
  const xrechnung = formatName(invoice).startsWith("XRechnung");
  return [
    ...missing.map((what): Check => ({
      level: "missing",
      text: `The ${what} is missing.`,
    })),
    ...wrong.map((text): Check => ({ level: "missing", text })),
    ...badIbans.map(({ iban }): Check => ({
      level: "missing",
      text: `The IBAN ${iban} isn't valid. Don't pay before you ask the sender.`,
    })),
    ...(xrechnung && !invoice.buyerReference
      ? [
          {
            level: "missing",
            text: "The buyer reference is missing. XRechnung asks for one, such as the Leitweg-ID.",
          } as const,
        ]
      : []),
    ...(isWithoutItems(invoice)
      ? [
          {
            level: "advice",
            text: "This profile has no items in the XML. In Germany it doesn't count as an e-invoice.",
          } as const,
        ]
      : []),
    ...(vat && !vat.valid
      ? [
          {
            level: "advice",
            text: `The VAT number ${invoice.seller.vatId} doesn't have the right format or check digits.`,
          } as const,
        ]
      : []),
    ...(invoice.dueDate && invoice.date && invoice.dueDate < invoice.date
      ? [
          {
            level: "advice",
            text: "Payment is due before the date of the invoice.",
          } as const,
        ]
      : []),
    ...(wrong.length === 0 && invoice.totals.gross !== undefined
      ? [{ level: "good", text: "The sums add up." } as const]
      : []),
    ...(goodIban && badIbans.length === 0
      ? [
          {
            level: "good",
            text: "The IBAN has the right length and check digits.",
          } as const,
        ]
      : []),
  ];
};
