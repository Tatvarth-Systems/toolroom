import { shiftDays } from "@/tools/business/_billing/draft";
import {
  ACCENTS,
  cleanBase,
  EMPTY_PARTY,
  mergeShape,
  nextNumber,
  oneOf,
  parseRows,
} from "@/tools/business/_documents/draft";

import {
  TREATMENTS,
  type AddressDraft,
  type EInvoiceDraft,
  type ItemDraft,
  type Treatment,
} from "./logic";

/** Days until payment on a new invoice. */
const DUE_DAYS = 14;

const EMPTY_ADDRESS: AddressDraft = {
  street: "",
  zip: "",
  city: "",
  country: "DE",
};

const EMPTY_ITEM: ItemDraft = {
  id: "1",
  name: "",
  details: "",
  quantity: "1",
  unit: "HUR",
  price: "",
  rate: "19",
};

/** Makes an empty item with an id no other has, keeping the last one's unit and rate as a head start. */
export const newItem = (lines: readonly ItemDraft[]): ItemDraft => ({
  ...EMPTY_ITEM,
  id: String(Math.max(0, ...lines.map((line) => Number(line.id) || 0)) + 1),
  unit: lines.at(-1)?.unit ?? EMPTY_ITEM.unit,
  rate: lines.at(-1)?.rate ?? EMPTY_ITEM.rate,
});

export const BLANK: EInvoiceDraft = {
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: ACCENTS[0].value,
  date: "",
  type: "380",
  number: "",
  dueDate: "",
  deliveryDate: "",
  sellerAddress: EMPTY_ADDRESS,
  contact: "",
  vatId: "",
  steuernummer: "",
  buyerName: "",
  buyerAddress: EMPTY_ADDRESS,
  buyerEmail: "",
  buyerVatId: "",
  buyerReference: "",
  order: "",
  previous: "",
  treatment: "vat",
  lines: [EMPTY_ITEM],
  discount: "",
  paid: "",
  iban: "",
  bic: "",
  accountName: "",
  terms: "",
  notes: "",
};

/** Gives a new invoice its number and dates. */
export const stamp = (draft: EInvoiceDraft, today: string): EInvoiceDraft => ({
  ...draft,
  number: draft.number || "RE-001",
  date: today,
  deliveryDate: today,
  dueDate: shiftDays(today, DUE_DAYS),
});

/** Made up, like every example; the IBAN is the usual one from textbooks. */
export const EXAMPLE: EInvoiceDraft = stamp(
  {
    ...BLANK,
    seller: {
      ...EMPTY_PARTY,
      name: "Studio Blaufink",
      email: "rechnung@blaufink.example",
      phone: "+49 30 0000000",
    },
    contact: "Alex Beispiel",
    sellerAddress: {
      street: "Musterstraße 12",
      zip: "10115",
      city: "Berlin",
      country: "DE",
    },
    vatId: "DE123456788",
    buyerName: "Lindenhof Möbel GmbH",
    buyerAddress: {
      street: "Beispielweg 4",
      zip: "50667",
      city: "Köln",
      country: "DE",
    },
    buyerEmail: "einkauf@lindenhof.example",
    buyerReference: "Bestellung 4711",
    number: "RE-014",
    lines: [
      {
        id: "1",
        name: "Webdesign",
        details: "Neue Startseite mit drei Unterseiten",
        quantity: "16",
        unit: "HUR",
        price: "85",
        rate: "19",
      },
      {
        id: "2",
        name: "Gedruckter Katalog",
        details: "48 Seiten",
        quantity: "200",
        unit: "C62",
        price: "3.40",
        rate: "7",
      },
    ],
    iban: "DE89 3704 0044 0532 0130 00",
    terms: "Zahlbar innerhalb von 14 Tagen ohne Abzug.",
  },
  "2026-12-29",
);

/** Starts the next invoice: keeps your own details and terms, and clears the customer and the items. */
export const nextInvoice = (
  draft: EInvoiceDraft,
  today: string,
): EInvoiceDraft =>
  stamp(
    {
      ...BLANK,
      seller: draft.seller,
      logo: draft.logo,
      signature: draft.signature,
      signatory: draft.signatory,
      accent: draft.accent,
      sellerAddress: draft.sellerAddress,
      contact: draft.contact,
      vatId: draft.vatId,
      steuernummer: draft.steuernummer,
      treatment: draft.treatment,
      iban: draft.iban,
      bic: draft.bic,
      accountName: draft.accountName,
      terms: draft.terms,
      number: nextNumber(draft.number),
      lines: [{ ...newItem(draft.lines), id: "1" }],
    },
    today,
  );

/** Rebuilds a draft from saved data, dropping anything unknown or damaged; undefined when there is nothing to use. */
export const restoreDraft = (
  saved: unknown,
  today: string,
): EInvoiceDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const draft = cleanBase(mergeShape(BLANK, saved));
  const lines = parseRows(EMPTY_ITEM, (saved as { lines?: unknown }).lines);
  const whole: EInvoiceDraft = {
    ...draft,
    type: oneOf(draft.type, ["380", "381", "384"], "380"),
    treatment: oneOf(
      draft.treatment,
      Object.keys(TREATMENTS) as Treatment[],
      "vat",
    ),
    lines: lines.length > 0 ? lines : BLANK.lines,
  };
  // Only the business details were saved, by another tool: this is a new invoice.
  return whole.date ? whole : stamp(whole, today);
};
