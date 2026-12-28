import type {
  DocumentView,
  Party,
  ViewColumn,
  ViewParty,
  ViewTotal,
} from "../_documents/types";
import {
  dateText,
  filled,
  partyView,
  textLines,
  withShares,
} from "../_documents/view";
import { saysTaxInvoice } from "./regions";
import {
  amountIn,
  computeBilling,
  hasSecondTax,
  moneyIn,
  plainNumber,
  readBillingLine,
  unitPrice,
  type BillingTotals,
} from "./totals";
import type { BillingConfig, BillingDraft } from "./types";

/** Lays out a name and address without the Indian state and GSTIN that saved business details may hold. */
export const plainParty = (heading: string, party: Party): ViewParty =>
  partyView(heading, { ...party, gstin: "", state: "" }, { showGst: false });

/** Heading used when none is typed. */
export const defaultTitle = (
  config: BillingConfig,
  draft: BillingDraft,
): string =>
  config.bill && draft.taxMode === "tax" && saysTaxInvoice(draft.currency)
    ? "Tax Invoice"
    : config.title;

/** Lists the figures under the items, down to what is still to be paid. */
const totalsList = (
  config: BillingConfig,
  draft: BillingDraft,
  totals: BillingTotals,
): ViewTotal[] => {
  const { currency } = draft;
  /** Writes money in the document's currency. */
  const money = (value: number): string => moneyIn(value, currency);
  const inclusive = draft.pricesIncludeTax;
  /** Names a tax row, with the amount it is on when there are several. */
  const taxLabel = ({ name, rate, base }: BillingTotals["taxes"][number]) =>
    `${inclusive ? "Includes " : ""}${name} ${plainNumber(rate, currency)}%${
      totals.taxes.length > 1 ? ` on ${amountIn(base, currency)}` : ""
    }`;
  const paid = config.bill ? totals.paid : 0;
  return [
    // Without tax or a discount the subtotal would only repeat the total.
    ...(totals.discount > 0 || (totals.taxes.length > 0 && !inclusive)
      ? [{ label: "Subtotal", value: money(totals.subtotal) }]
      : []),
    ...(totals.discount > 0
      ? [
          {
            label:
              draft.discountKind === "percent"
                ? `Discount ${draft.discount.trim().replace(/%$/, "")}%`
                : "Discount",
            value: `−${money(totals.discount)}`,
          },
        ]
      : []),
    ...totals.taxes.map((row) => ({
      label: taxLabel(row),
      value: money(row.amount),
    })),
    { label: config.totalLabel, value: money(totals.total), strong: true },
    ...(totals.deposit > 0 && !config.bill
      ? [
          {
            label: `Deposit to start (${draft.deposit.trim().replace(/%$/, "")}%)`,
            value: money(totals.deposit),
            strong: true,
          },
        ]
      : []),
    ...(paid > 0
      ? [
          { label: "Paid", value: `−${money(paid)}` },
          {
            label: "Balance due",
            value: money(totals.balance),
            strong: true,
          },
        ]
      : []),
  ];
};

/** Turns a draft into the finished document that the preview, the print and the PDF all draw. */
export const billingView = (
  config: BillingConfig,
  draft: BillingDraft,
): DocumentView => {
  const { currency } = draft;
  const totals = computeBilling(draft);
  const title = draft.title.trim() || defaultTitle(config, draft);
  const taxed = draft.taxMode === "tax";
  const seller = plainParty("From", draft.seller);
  const buyer = plainParty(config.buyerHeading, draft.buyer);
  const signed = draft.signature !== "" || draft.signatory.trim() !== "";
  const hasUnit = draft.lines.some((line) => line.unit.trim());
  const columns: (ViewColumn | false)[] = [
    { key: "item", label: "Description", align: "left", width: 42 },
    {
      key: "quantity",
      label: "Quantity",
      align: "right",
      width: hasUnit ? 16 : 12,
    },
    { key: "rate", label: "Price", align: "right", width: 15 },
    taxed && {
      key: "tax",
      label: [draft.taxName.trim() || "Tax"]
        .concat(hasSecondTax(draft) ? draft.taxName2.trim() : [])
        .join(" + "),
      align: "right",
      width: hasSecondTax(draft) ? 17 : 12,
    },
    { key: "amount", label: "Amount", align: "right", width: 17 },
  ];

  return {
    paper: draft.paper,
    title,
    accent: draft.accent,
    logo: draft.logo,
    seller: {
      ...seller,
      lines: [...seller.lines, draft.taxNumber.trim()].filter(Boolean),
    },
    facts: filled([
      { label: "Number", value: draft.number },
      { label: "Date", value: dateText(draft.date) },
      { label: "Supplied on", value: dateText(draft.supplyDate) },
      { label: config.due.paper, value: dateText(draft.dueDate) },
      { label: config.reference.paper, value: draft.reference },
    ]),
    parties: [
      {
        ...buyer,
        lines: [...buyer.lines, draft.buyerTaxNumber.trim()].filter(Boolean),
      },
      ...(draft.shipTo.trim()
        ? [
            {
              heading: "Deliver to",
              name: "",
              lines: textLines(draft.shipTo),
            },
          ]
        : []),
    ],
    banner: "",
    items: {
      label: "Items",
      columns: withShares(
        columns.filter((column): column is ViewColumn => Boolean(column)),
      ),
      rows: draft.lines.map((line, index) => {
        const read = readBillingLine(line);
        const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
        return {
          item: line.description.trim(),
          details: line.details.trim(),
          quantity:
            `${plainNumber(quantity, currency)} ${line.unit.trim()}`.trim(),
          rate: unitPrice(read.rate.value ?? 0, currency),
          tax: [read.tax, ...(hasSecondTax(draft) ? [read.tax2] : [])]
            .map(({ value }) => `${plainNumber(value ?? 0, currency)}%`)
            .join(" + "),
          amount: amountIn(totals.lines[index], currency),
        };
      }),
    },
    totals: totalsList(config, draft, totals),
    words: "",
    payment: [],
    notes: [
      {
        heading: draft.taxName.trim() || "Tax",
        text:
          draft.taxMode === "reverse"
            ? "Reverse charge: the customer accounts for the tax."
            : "",
      },
      {
        heading: "How to pay",
        text: config.bill || totals.deposit > 0 ? draft.howToPay.trim() : "",
      },
      { heading: "Notes", text: draft.notes.trim() },
      { heading: "Terms", text: draft.terms.trim() },
    ].filter((note) => note.text !== ""),
    disclaimer: "",
    signature: {
      above: signed && seller.name ? `For ${seller.name}` : "",
      image: draft.signature,
      below: draft.signatory.trim(),
      none: !signed,
    },
    counterSign: config.counterSign,
    footer: [title, draft.number.trim(), buyer.name].filter(Boolean).join(" "),
  };
};
