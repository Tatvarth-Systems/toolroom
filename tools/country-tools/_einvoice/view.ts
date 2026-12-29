import {
  amountIn,
  moneyIn,
  plainNumber,
  unitPrice,
} from "@/tools/business/_billing/totals";
import type {
  DocumentView,
  ViewParty,
  ViewTotal,
} from "@/tools/business/_documents/types";
import {
  dateText,
  filled,
  textLines,
  withShares,
} from "@/tools/business/_documents/view";

import { countryName, spacedIban } from "../_kit/iban";
import { safeCurrency } from "./checks";
import {
  CATEGORIES,
  paymentName,
  typeName,
  unitName,
  type EAddress,
  type EAdjustment,
  type EInvoice,
  type ELine,
  type EParty,
} from "./model";

/** Writes a period, a single day or nothing. */
const periodText = (from: string, to: string): string =>
  [dateText(from), dateText(to)].filter(Boolean).join(" – ");

/** Writes an address line by line. */
const addressLines = (where: EAddress): string[] =>
  [
    where.street,
    where.extra,
    [where.zip, where.city].filter(Boolean).join(" "),
    where.country && countryName(where.country),
  ].filter(Boolean);

/** Lays out a party with everything the file says about it. */
const partyLines = (heading: string, party: EParty): ViewParty => ({
  heading,
  name: party.name,
  lines: [
    party.tradeName,
    ...addressLines(party),
    party.vatId && `VAT ID: ${party.vatId}`,
    party.taxNumber && `Tax number: ${party.taxNumber}`,
    party.legalId && `Company number: ${party.legalId}`,
    party.contact,
    party.phone,
    party.email || (party.endpointScheme === "EM" ? party.endpoint : ""),
  ].filter(Boolean),
});

/** Names a discount or charge with its percentage. */
const adjustmentText = (item: EAdjustment, currency: string): string =>
  [
    item.reason || (item.charge ? "Charge" : "Discount"),
    item.percent !== undefined && `${plainNumber(item.percent, currency)}%`,
  ]
    .filter(Boolean)
    .join(" ");

/** Lists what stands under the name of an item. */
const lineDetails = (line: ELine, currency: string): string =>
  [
    line.description !== line.name && line.description,
    line.note,
    periodText(line.from, line.to),
    ...line.adjustments.map(
      (item) =>
        `${adjustmentText(item, currency)}: ${item.charge ? "+" : "−"}${amountIn(item.amount, currency)}`,
    ),
  ]
    .filter(Boolean)
    .join("\n");

/** Writes the VAT of an item: its rate, or why there is none. */
const vatText = (
  { category, rate }: Pick<ELine, "category" | "rate">,
  currency: string,
): string =>
  rate || category === "S" || !CATEGORIES[category]
    ? rate === undefined
      ? ""
      : `${plainNumber(rate, currency)}%`
    : CATEGORIES[category];

/** Lists the totals down to what is to be paid. */
const totalsOf = (invoice: EInvoice, currency: string): ViewTotal[] => {
  const { totals, taxes, adjustments } = invoice;
  /** Builds a row for an amount, or none when the file doesn't have it. */
  const row = (
    label: string,
    value: number | undefined,
    strong = false,
  ): ViewTotal[] =>
    value === undefined
      ? []
      : [{ label, value: moneyIn(value, currency), strong }];
  const same = totals.paid === undefined && totals.due === totals.gross;
  return [
    ...(adjustments.length > 0 ? row("Items", totals.lines) : []),
    ...adjustments.flatMap((item) =>
      row(
        adjustmentText(item, currency),
        item.charge ? item.amount : -item.amount,
      ),
    ),
    ...row("Total before VAT", totals.net),
    ...(taxes.length > 0
      ? taxes.flatMap((tax) =>
          row(
            tax.rate
              ? `VAT ${plainNumber(tax.rate, currency)}%${taxes.length > 1 && tax.base !== undefined ? ` on ${amountIn(tax.base, currency)}` : ""}`
              : (CATEGORIES[tax.category] ?? "VAT"),
            tax.amount,
          ),
        )
      : row("VAT", totals.tax)),
    ...row(same ? "Amount due" : "Total with VAT", totals.gross, true),
    ...(totals.paid ? row("Already paid", -totals.paid) : []),
    ...(totals.rounding ? row("Rounding", totals.rounding) : []),
    ...(same ? [] : row("Amount due", totals.due, true)),
  ];
};

/** Turns an e-invoice into the page that the preview, the print and the PDF all draw. */
export const invoiceView = (
  invoice: EInvoice,
  disclaimer: string,
): DocumentView => {
  const currency = safeCurrency(invoice.currency);
  const title = typeName(invoice.type);
  const { accounts } = invoice;
  const reasons = [
    ...new Set(invoice.taxes.map(({ reason }) => reason).filter(Boolean)),
  ];
  return {
    paper: "a4",
    title,
    accent: "#1d4ed8",
    logo: "",
    seller: partyLines("From", invoice.seller),
    facts: filled([
      { label: "Number", value: invoice.number },
      { label: "Date", value: dateText(invoice.date) },
      { label: "Payment due", value: dateText(invoice.dueDate) },
      { label: "Delivered on", value: dateText(invoice.deliveryDate) },
      { label: "Period", value: periodText(invoice.from, invoice.to) },
      { label: "Buyer reference", value: invoice.buyerReference },
      { label: "Customer number", value: invoice.buyer.id },
      { label: "Order", value: invoice.order },
      { label: "Contract", value: invoice.contract },
      { label: "Project", value: invoice.project },
      { label: "Refers to", value: invoice.previous.join(", ") },
      { label: "Currency", value: invoice.currency },
    ]),
    parties: [
      partyLines("Bill to", invoice.buyer),
      ...(invoice.shipTo.name || invoice.shipTo.city
        ? [
            {
              heading: "Delivered to",
              name: invoice.shipTo.name,
              lines: addressLines(invoice.shipTo),
            },
          ]
        : []),
    ],
    banner: "",
    items:
      invoice.lines.length > 0
        ? {
            label: "Items",
            columns: withShares([
              { key: "item", label: "Description", align: "left", width: 42 },
              {
                key: "quantity",
                label: "Quantity",
                align: "right",
                width: 16,
              },
              { key: "price", label: "Price", align: "right", width: 14 },
              { key: "vat", label: "VAT", align: "right", width: 13 },
              { key: "amount", label: "Amount", align: "right", width: 15 },
            ]),
            rows: invoice.lines.map((line) => ({
              item: line.name || line.description,
              details: lineDetails(line, currency),
              quantity:
                line.quantity === undefined
                  ? ""
                  : `${plainNumber(line.quantity, currency)} ${unitName(line.unit)}`.trim(),
              price:
                line.price === undefined
                  ? ""
                  : `${unitPrice(line.price, currency)}${line.priceBase && line.priceBase !== 1 ? ` per ${plainNumber(line.priceBase, currency)}` : ""}`,
              vat: vatText(line, currency),
              amount:
                line.net === undefined ? "" : amountIn(line.net, currency),
            })),
          }
        : undefined,
    totals: totalsOf(invoice, currency),
    words: "",
    payment: filled([
      { label: "How", value: paymentName(invoice.paymentCode) },
      ...accounts.flatMap((account) => [
        { label: "Account holder", value: account.name },
        {
          label: "IBAN",
          value: spacedIban(account.iban.replace(/\s/g, "")),
        },
        { label: "BIC", value: account.bic },
      ]),
      { label: "Taken from", value: spacedIban(invoice.debitIban) },
      { label: "Mandate", value: invoice.mandate },
      { label: "Reference", value: invoice.paymentReference },
    ]),
    notes: [
      { heading: "VAT", text: reasons.join("\n") },
      {
        heading: "Terms of payment",
        text: textLines(invoice.terms).join("\n"),
      },
      { heading: "Notes", text: invoice.notes.join("\n") },
    ].filter(({ text }) => text !== ""),
    disclaimer,
    signature: { above: "", image: "", below: "", none: true },
    counterSign: "",
    footer: [title, invoice.number, invoice.seller.name]
      .filter(Boolean)
      .join(" "),
  };
};
