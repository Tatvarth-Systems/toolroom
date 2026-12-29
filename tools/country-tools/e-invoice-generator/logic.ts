import { parseDay } from "@/lib/dates";
import { readNumber, roundTo } from "@/lib/money";
import type { BaseDraft } from "@/tools/business/_documents/types";

import {
  UNITS,
  XRECHNUNG_PROFILE,
  type EAdjustment,
  type EInvoice,
  type EParty,
  type ETax,
} from "../_einvoice/model";
import { checkIban, cleanIban } from "../_kit/iban";
import { checkVatNumber } from "../eu-vat-number-validator/logic";

/** How the sale is treated for VAT. */
export type Treatment = "vat" | "small" | "reverse" | "eu" | "export";

export type ItemDraft = {
  id: string;
  name: string;
  details: string;
  quantity: string;
  unit: string;
  price: string;
  /** Percent of VAT, used when VAT is charged. */
  rate: string;
};

export type AddressDraft = {
  street: string;
  zip: string;
  city: string;
  country: string;
};

/** What the visitor types; the seller's name, email and phone are shared with the other document tools. */
export type EInvoiceDraft = BaseDraft & {
  /** 380 for an invoice, 381 for a credit note, 384 for a corrected invoice. */
  type: string;
  number: string;
  dueDate: string;
  deliveryDate: string;
  sellerAddress: AddressDraft;
  /** Person or department to ask, which XRechnung wants to know. */
  contact: string;
  vatId: string;
  steuernummer: string;
  buyerName: string;
  buyerAddress: AddressDraft;
  buyerEmail: string;
  buyerVatId: string;
  /** Leitweg-ID or another reference that the buyer gave. */
  buyerReference: string;
  order: string;
  /** Number of the invoice that a credit note or correction belongs to. */
  previous: string;
  treatment: Treatment;
  lines: ItemDraft[];
  /** Percent off everything. */
  discount: string;
  paid: string;
  iban: string;
  bic: string;
  accountName: string;
  terms: string;
  notes: string;
};

/** The VAT category and the wording of each treatment. */
export const TREATMENTS: Readonly<
  Record<Treatment, { label: string; category: string; reason: string }>
> = {
  vat: { label: "Charge German VAT", category: "S", reason: "" },
  small: {
    label: "Small business, no VAT (§ 19 UStG)",
    category: "E",
    reason: "Steuerfrei nach § 19 UStG (Kleinunternehmer)",
  },
  reverse: {
    label: "Reverse charge (§ 13b UStG)",
    category: "AE",
    reason: "Steuerschuldnerschaft des Leistungsempfängers",
  },
  eu: {
    label: "Goods to a business in another EU country",
    category: "K",
    reason: "Steuerfreie innergemeinschaftliche Lieferung",
  },
  export: {
    label: "Goods exported outside the EU",
    category: "G",
    reason: "Steuerfreie Ausfuhrlieferung",
  },
};

/** Types of document on offer. */
export const TYPE_OPTIONS = [
  { value: "380", label: "Invoice" },
  { value: "381", label: "Credit note" },
  { value: "384", label: "Corrected invoice" },
] as const;

/** Reads the figures of an item; a blank quantity counts as one. */
export const readItem = (item: ItemDraft) => ({
  quantity: readNumber(item.quantity),
  price: readNumber(item.price),
  rate: readNumber(item.rate, { max: 100 }),
});

/** Takes spaces out of a number and writes it in capitals. */
const compact = (text: string): string => text.replace(/\s/g, "").toUpperCase();

/** Says which VAT category an item has; German law knows a real rate of 0% for solar panels. */
const categoryOf = (treatment: Treatment, rate: number): string =>
  treatment === "vat" && rate === 0 ? "Z" : TREATMENTS[treatment].category;

/** Takes the spaces around an address away. */
const trimmed = (address: AddressDraft): AddressDraft => ({
  street: address.street.trim(),
  zip: address.zip.trim(),
  city: address.city.trim(),
  country: address.country,
});

/** Builds a party from a name, an address and the extras of one side. */
const partyFrom = (
  name: string,
  address: AddressDraft,
  email: string,
  more: Partial<EParty>,
): EParty => ({
  id: "",
  name: name.trim(),
  tradeName: "",
  ...trimmed(address),
  extra: "",
  region: "",
  vatId: "",
  taxNumber: "",
  legalId: "",
  endpoint: email.trim(),
  endpointScheme: "EM",
  contact: "",
  phone: "",
  email: "",
  ...more,
});

/** Turns what was typed into an invoice with all sums: VAT is rounded once for each rate, as the standard asks. */
export const buildInvoice = (draft: EInvoiceDraft): EInvoice => {
  const { treatment } = draft;
  const { reason } = TREATMENTS[treatment];
  const lines = draft.lines.map((item, index) => {
    const read = readItem(item);
    const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
    // The price keeps four decimals, like the file, so that quantity × price stays right.
    const price = roundTo(read.price.value ?? 0, 4);
    const rate = treatment === "vat" ? (read.rate.value ?? 0) : 0;
    return {
      id: String(index + 1),
      name: item.name.trim(),
      description: item.details.trim(),
      note: "",
      quantity,
      unit: item.unit,
      price,
      net: roundTo(quantity * price),
      category: categoryOf(treatment, rate),
      rate,
      from: "",
      to: "",
      adjustments: [],
    };
  });

  const percent = readNumber(draft.discount, { max: 100 }).value ?? 0;
  const groups = new Map<
    string,
    { category: string; rate: number; net: number }
  >();
  for (const { category, rate, net } of lines) {
    const key = `${category}${rate}`;
    const group = groups.get(key) ?? { category, rate, net: 0 };
    groups.set(key, { ...group, net: roundTo(group.net + net) });
  }
  const adjustments: EAdjustment[] = [];
  const taxes = [...groups.values()].map(({ category, rate, net }): ETax => {
    const off = roundTo((net * percent) / 100);
    if (off > 0)
      adjustments.push({
        charge: false,
        amount: off,
        reason: `Rabatt ${percent}%`,
        category,
        rate,
      });
    const base = roundTo(net - off);
    return {
      category,
      rate,
      base,
      amount: roundTo((base * rate) / 100),
      reason: category === "Z" ? "" : reason,
    };
  });

  /** Adds up amounts to the cent. */
  const sum = (values: readonly (number | undefined)[]): number =>
    roundTo(values.reduce<number>((total, value) => total + (value ?? 0), 0));
  const items = sum(lines.map(({ net }) => net));
  const allowances = sum(adjustments.map((item) => item.amount));
  const net = roundTo(items - allowances);
  const tax = sum(taxes.map(({ amount }) => amount));
  const gross = roundTo(net + tax);
  const paid = readNumber(draft.paid).value ?? 0;
  const goods = treatment === "eu" || treatment === "export";

  return {
    syntax: "UBL",
    profile: XRECHNUNG_PROFILE,
    type: draft.type,
    number: draft.number.trim(),
    date: draft.date,
    // UBL has no due date on credit notes, because the seller pays.
    dueDate: draft.type === "381" ? "" : draft.dueDate,
    deliveryDate: draft.deliveryDate || draft.date,
    from: "",
    to: "",
    currency: "EUR",
    buyerReference: draft.buyerReference.trim(),
    order: draft.order.trim(),
    contract: "",
    project: "",
    previous: [draft.previous.trim()].filter(Boolean),
    notes: [draft.notes.trim()].filter(Boolean),
    seller: partyFrom(
      draft.seller.name,
      draft.sellerAddress,
      draft.seller.email,
      {
        // The standard wants a second identifier from sellers without a VAT ID.
        id: draft.vatId.trim() ? "" : draft.steuernummer.trim(),
        vatId: compact(draft.vatId),
        taxNumber: draft.steuernummer.trim(),
        contact: draft.contact.trim() || draft.seller.name.trim(),
        phone: draft.seller.phone.trim(),
        email: draft.seller.email.trim(),
      },
    ),
    buyer: partyFrom(draft.buyerName, draft.buyerAddress, draft.buyerEmail, {
      vatId: compact(draft.buyerVatId),
    }),
    payee: "",
    shipTo: {
      name: "",
      extra: "",
      ...(goods
        ? trimmed(draft.buyerAddress)
        : { street: "", zip: "", city: "", country: "" }),
    },
    paymentCode: "58",
    paymentReference: draft.number.trim(),
    accounts: [
      {
        iban: cleanIban(draft.iban),
        bic: compact(draft.bic),
        name: draft.accountName.trim() || draft.seller.name.trim(),
      },
    ],
    debitIban: "",
    mandate: "",
    terms: draft.terms.trim(),
    adjustments,
    taxes,
    totals: {
      lines: items,
      allowances: allowances || undefined,
      net,
      tax,
      gross,
      paid: paid || undefined,
      due: roundTo(gross - paid),
    },
    lines,
    attachments: [],
  };
};

/** Checks that text looks like an email address. */
const isEmail = (text: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());

/** Lists fields that are blank. */
const blanks = (fields: readonly (readonly [string, string])[]): string[] =>
  fields.filter(([value]) => !value.trim()).map(([, problem]) => problem);

/** Lists what the recipient's software would refuse. The XML can only be saved once this is empty. */
export const findProblems = (draft: EInvoiceDraft): string[] => {
  const { seller, sellerAddress, buyerAddress, treatment } = draft;
  const problems = [
    ...blanks([
      [seller.name, "Add your business name."],
      [sellerAddress.street, "Add your street."],
      [sellerAddress.zip, "Add your postcode."],
      [sellerAddress.city, "Add your city."],
      [seller.phone, "Add your phone number. XRechnung requires one."],
      [seller.email, "Add your email address. XRechnung requires one."],
      [draft.buyerName, "Add the customer's name."],
      [buyerAddress.street, "Add the customer's street."],
      [buyerAddress.zip, "Add the customer's postcode."],
      [buyerAddress.city, "Add the customer's city."],
      [draft.buyerEmail, "Add the customer's email address."],
      [
        draft.buyerReference,
        "Add the buyer reference. Public offices give you a Leitweg-ID; for a company, use its order number or a name.",
      ],
      [draft.number, "Add the invoice number."],
      [draft.date, "Add the date."],
      [draft.iban, "Add your IBAN."],
    ]),
  ];
  /** Adds a problem when something is wrong. */
  const need = (wrong: boolean, problem: string) => {
    if (wrong) problems.push(problem);
  };

  need(
    seller.email.trim() !== "" && !isEmail(seller.email),
    "Check your email address.",
  );
  need(
    draft.buyerEmail.trim() !== "" && !isEmail(draft.buyerEmail),
    "Check the customer's email address.",
  );
  need(
    seller.phone.trim() !== "" && seller.phone.replace(/\D/g, "").length < 3,
    "Check your phone number.",
  );
  need(
    !draft.vatId.trim() && !draft.steuernummer.trim(),
    "Add your VAT ID or your tax number.",
  );
  for (const [text, whose] of [
    [draft.vatId, "your"],
    [draft.buyerVatId, "the customer's"],
  ]) {
    const typed = compact(text);
    // Numbers from outside the EU can't be checked.
    need(
      typed !== "" &&
        (!/^[A-Z]{2}/.test(typed) ||
          (!checkVatNumber(typed).valid &&
            checkVatNumber(typed).country !== undefined)),
      `Check ${whose} VAT ID. It has two letters and then the number, such as DE136695976.`,
    );
  }
  need(
    draft.iban.trim() !== "" && !checkIban(draft.iban).valid,
    `Check your IBAN. ${checkIban(draft.iban).problem ?? ""}.`,
  );
  need(
    draft.bic.trim() !== "" &&
      !/^[A-Z]{6}[A-Z\d]{2}([A-Z\d]{3})?$/.test(compact(draft.bic)),
    "Check the BIC. It has 8 or 11 characters.",
  );

  if (treatment === "reverse" || treatment === "eu") {
    need(
      !draft.vatId.trim(),
      "Add your VAT ID. This kind of invoice needs it.",
    );
    need(!draft.buyerVatId.trim(), "Add the customer's VAT ID.");
  }
  need(
    treatment === "eu" && buyerAddress.country === sellerAddress.country,
    "The customer must be in another EU country for a supply within the EU.",
  );
  need(
    draft.type !== "380" && !draft.previous.trim(),
    "Add the number of the invoice that this one corrects.",
  );
  for (const date of [draft.date, draft.dueDate, draft.deliveryDate])
    need(date !== "" && parseDay(date) === undefined, "Check the dates.");
  need(
    draft.dueDate !== "" && draft.dueDate < draft.date,
    "Payment is due before the date of the invoice.",
  );

  draft.lines.forEach((item, index) => {
    const read = readItem(item);
    const name = item.name.trim() || `item ${index + 1}`;
    need(!item.name.trim(), `Name item ${index + 1}.`);
    need(Boolean(read.quantity.error), `Check the quantity of ${name}.`);
    need(read.price.value === undefined, `Add the price of ${name}.`);
    need(
      treatment === "vat" && read.rate.value === undefined,
      `Add the VAT rate of ${name}.`,
    );
    need(!UNITS[item.unit], `Choose the unit of ${name}.`);
  });
  need(
    Boolean(readNumber(draft.discount, { max: 100 }).error),
    "Check the discount.",
  );
  const { due = 0 } = buildInvoice(draft).totals;
  need(
    Boolean(readNumber(draft.paid).error) || due < 0,
    "Check the amount already paid. It can't be more than the total.",
  );
  need(
    due > 0 && draft.type !== "381" && !draft.dueDate && !draft.terms.trim(),
    "Add the day payment is due, or terms of payment.",
  );
  need(
    draft.type === "381" && !draft.terms.trim(),
    "Say in the terms how you pay the money back.",
  );
  return [...new Set(problems)];
};
