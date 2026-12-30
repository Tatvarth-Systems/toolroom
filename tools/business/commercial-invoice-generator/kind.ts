import { homeCurrency } from "@/lib/home-currency";
import { readNumber } from "@/lib/money";

import { paperFor } from "../_billing/regions";
import { amountIn, moneyIn, plainNumber, unitPrice } from "../_billing/totals";
import { plainParty } from "../_billing/view";
import { nextNumber } from "../_documents/draft";
import type { DocumentKind } from "../_documents/kind";
import type { DocumentView, ViewColumn } from "../_documents/types";
import { dateText, filled, textLines, withShares } from "../_documents/view";
import { blankCustoms, EXAMPLE, parseCustoms } from "./draft";
import { CustomsEditor } from "./editor";
import {
  computeCustoms,
  findCustomsProblems,
  readGoods,
  type CustomsDraft,
} from "./logic";

/** Gives a new invoice its number and date. */
const stamp = (draft: CustomsDraft, today: string): CustomsDraft => ({
  ...draft,
  number: draft.number || "CI-001",
  date: today,
});

/** Lays out the invoice the way customs officers and couriers read it. */
const viewOf = (draft: CustomsDraft): DocumentView => {
  const { currency, weightUnit } = draft;
  const totals = computeCustoms(draft);
  /** Writes money in the invoice's currency. */
  const money = (value: number): string => moneyIn(value, currency);
  /** Writes a weight, or nothing when there is none. */
  const weigh = (value = 0): string =>
    value > 0 ? `${plainNumber(value, currency)} ${weightUnit}` : "";
  const seller = plainParty("Exporter", draft.seller);
  const consignee = plainParty("Consignee", draft.consignee);
  const importer = textLines(draft.importer);
  const terms = [draft.incoterm, draft.incotermPlace.trim()]
    .filter(Boolean)
    .join(" ");
  const hasHs = draft.lines.some((line) => line.hsCode.trim());
  const hasWeight = totals.netWeight > 0;
  const columns: (ViewColumn | false)[] = [
    { key: "item", label: "Description of goods", align: "left", width: 33 },
    hasHs && { key: "hs", label: "HS code", align: "left", width: 13 },
    { key: "origin", label: "Made in", align: "left", width: 14 },
    { key: "quantity", label: "Quantity", align: "right", width: 12 },
    hasWeight && {
      key: "weight",
      label: "Net weight",
      align: "right",
      width: 12,
    },
    { key: "value", label: "Unit value", align: "right", width: 12 },
    { key: "amount", label: "Total value", align: "right", width: 14 },
  ];
  const charges = [
    { label: "Freight", amount: totals.freight },
    { label: "Insurance", amount: totals.insurance },
    { label: "Other charges", amount: totals.other },
  ].filter(({ amount }) => amount > 0);

  return {
    paper: draft.paper,
    title: "Commercial Invoice",
    accent: draft.accent,
    logo: draft.logo,
    seller: {
      ...seller,
      lines: [...seller.lines, draft.taxNumber.trim()].filter(Boolean),
    },
    facts: filled([
      { label: "Number", value: draft.number },
      { label: "Date", value: dateText(draft.date) },
      { label: "Reference", value: draft.reference },
      { label: "Tracking no.", value: draft.tracking },
      { label: "Reason", value: draft.reason },
      { label: "From", value: draft.exportCountry },
      { label: "To", value: draft.destination },
      { label: "Terms", value: terms && `${terms} (Incoterms 2020)` },
      { label: "Currency", value: currency },
    ]),
    parties: [
      {
        ...consignee,
        lines: [...consignee.lines, draft.consigneeTaxNumber.trim()].filter(
          Boolean,
        ),
      },
      ...(importer.length > 0
        ? [
            {
              heading: "Importer or buyer",
              name: importer[0],
              lines: importer.slice(1),
            },
          ]
        : []),
      {
        heading: "Shipment",
        name: "",
        lines: filled([
          { label: "Packages", value: draft.packages },
          { label: "Net weight", value: weigh(totals.netWeight) },
          {
            label: "Gross weight",
            value: weigh(readNumber(draft.grossWeight).value),
          },
        ]).map(({ label, value }) => `${label}: ${value}`),
      },
    ],
    banner: "",
    items: {
      label: "Goods",
      columns: withShares(
        columns.filter((column): column is ViewColumn => Boolean(column)),
      ),
      rows: draft.lines.map((line, index) => {
        const read = readGoods(line);
        const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
        return {
          item: line.description.trim(),
          details: line.details.trim(),
          hs: line.hsCode.trim() || "–",
          origin: line.origin.trim() || "–",
          quantity:
            `${plainNumber(quantity, currency)} ${line.unit.trim()}`.trim(),
          weight: weigh(read.weight.value) || "–",
          value: unitPrice(read.value.value ?? 0, currency),
          amount: amountIn(totals.lines[index], currency),
        };
      }),
    },
    totals: [
      ...(charges.length > 0
        ? [{ label: "Value of goods", value: money(totals.goods) }]
        : []),
      ...charges.map(({ label, amount }) => ({ label, value: money(amount) })),
      {
        label: `Total (${currency})`,
        value: money(totals.total),
        strong: true,
      },
    ],
    words: "",
    payment: [],
    notes: [
      { heading: "Notes", text: draft.notes.trim() },
      { heading: "Declaration", text: draft.declaration.trim() },
    ].filter((note) => note.text !== ""),
    disclaimer: "",
    signature: {
      above: seller.name && `For ${seller.name}`,
      image: draft.signature,
      below: [
        "Signature of exporter",
        draft.signatory.trim(),
        dateText(draft.date),
      ]
        .filter(Boolean)
        .join("\n"),
    },
    counterSign: "",
    footer: ["Commercial invoice", draft.number.trim(), consignee.name]
      .filter(Boolean)
      .join(" "),
  };
};

/** Commercial invoices that travel with goods for customs. */
export const kind: DocumentKind<CustomsDraft> = {
  slug: "commercial-invoice-generator",
  noun: "commercial invoice",
  example: EXAMPLE,
  dateExample: (today) => ({
    ...EXAMPLE,
    date: today,
    paper: paperFor(homeCurrency()),
  }),
  start: (_, today) => stamp(blankCustoms(homeCurrency()), today),
  next: [
    {
      label: "Next shipment",
      build: (draft, today) =>
        stamp(
          {
            ...draft,
            tracking: "",
            reference: "",
            notes: "",
            number: nextNumber(draft.number),
          },
          today,
        ),
    },
  ],
  restore: (saved, today) => {
    const draft = parseCustoms(saved, homeCurrency());
    return draft && !draft.date ? stamp(draft, today) : draft;
  },
  view: viewOf,
  copies: () => [""],
  problems: findCustomsProblems,
  Editor: CustomsEditor,
};
