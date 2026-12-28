import { readNumber, roundTo } from "@/lib/money";

import { decimalsOf } from "../_billing/totals";
import type { BaseDraft, Paper, Party } from "../_documents/types";

/** Why goods cross the border; customs treats a sale, a gift and a return differently. */
export const REASONS = [
  "Sale",
  "Sample",
  "Gift",
  "Return of goods",
  "Repair or warranty",
  "Temporary export",
  "Personal belongings",
  "Not for resale",
] as const;

/** The eleven Incoterms 2020 rules of the International Chamber of Commerce. */
export const INCOTERMS = [
  { value: "EXW", label: "EXW – Ex Works" },
  { value: "FCA", label: "FCA – Free Carrier" },
  { value: "CPT", label: "CPT – Carriage Paid To" },
  { value: "CIP", label: "CIP – Carriage and Insurance Paid To" },
  { value: "DAP", label: "DAP – Delivered at Place" },
  { value: "DPU", label: "DPU – Delivered at Place Unloaded" },
  { value: "DDP", label: "DDP – Delivered Duty Paid" },
  { value: "FAS", label: "FAS – Free Alongside Ship (sea)" },
  { value: "FOB", label: "FOB – Free on Board (sea)" },
  { value: "CFR", label: "CFR – Cost and Freight (sea)" },
  { value: "CIF", label: "CIF – Cost, Insurance and Freight (sea)" },
] as const;

export type GoodsLine = {
  id: string;
  description: string;
  /** What it is made of and used for. */
  details: string;
  hsCode: string;
  /** Country where the goods were made. */
  origin: string;
  quantity: string;
  unit: string;
  value: string;
  /** Net weight of the whole line, in the shipment's unit. */
  weight: string;
};

/** What the visitor types, exactly as typed. The exporter is the draft's `seller`. */
export type CustomsDraft = BaseDraft & {
  paper: Paper;
  currency: string;
  taxNumber: string;
  /** Who receives the goods. */
  consignee: Party;
  consigneeTaxNumber: string;
  /** Who buys or imports the goods, when it isn't the consignee. */
  importer: string;
  number: string;
  reference: string;
  /** Air waybill or tracking number. */
  tracking: string;
  exportCountry: string;
  destination: string;
  reason: string;
  incoterm: string;
  incotermPlace: string;
  lines: GoodsLine[];
  freight: string;
  insurance: string;
  other: string;
  packages: string;
  grossWeight: string;
  weightUnit: "kg" | "lb";
  notes: string;
  declaration: string;
};

/** Reads the figures of one line; a blank quantity counts as one. */
export const readGoods = (line: GoodsLine) => ({
  quantity: readNumber(line.quantity),
  value: readNumber(line.value),
  weight: readNumber(line.weight),
});

/** Adds up the goods, the charges and the net weight. */
export const computeCustoms = (draft: CustomsDraft) => {
  const decimals = decimalsOf(draft.currency);
  const lines = draft.lines.map((line) => {
    const read = readGoods(line);
    const quantity = read.quantity.error ? 0 : (read.quantity.value ?? 1);
    return roundTo(quantity * (read.value.value ?? 0), decimals);
  });
  const goods = roundTo(
    lines.reduce((sum, amount) => sum + amount, 0),
    decimals,
  );
  const freight = readNumber(draft.freight).value ?? 0;
  const insurance = readNumber(draft.insurance).value ?? 0;
  const other = readNumber(draft.other).value ?? 0;
  return {
    lines,
    goods,
    freight,
    insurance,
    other,
    total: roundTo(goods + freight + insurance + other, decimals),
    netWeight: roundTo(
      draft.lines.reduce(
        (sum, line) => sum + (readGoods(line).weight.value ?? 0),
        0,
      ),
      3,
    ),
  };
};

/** Words that say nothing about the goods when they stand alone. */
const VAGUE =
  /^(?:accessor(?:y|ies)|apparel|clothes|clothing|electronics?|equipment|gifts?|goods|household goods|items?|machinery|merchandise|parts?|personal effects|products?|samples?|spare parts|stuff|tools?|toys?)$/i;

/** Says whether a description is too short for customs to know what is in the box. */
export const isVague = (description: string): boolean =>
  VAGUE.test(description.trim());

/** Keeps the digits of an HS code, which people write with dots or spaces. */
export const hsDigits = (code: string): string => code.replace(/[\s.-]/g, "");

/** Checks the length of an HS code: six digits everywhere, and up to four more for one country's own tariff. */
export const isHsCode = (code: string): boolean =>
  /^\d{6}(?:\d{2}|\d{4})?$/.test(hsDigits(code));

/** Lists what is missing or likely to hold the parcel up. These are reminders: nothing stops a download. */
export const findCustomsProblems = (draft: CustomsDraft): string[] => {
  const problems: string[] = [];
  const { seller, consignee } = draft;
  const totals = computeCustoms(draft);
  if (!seller.name.trim()) problems.push("Add the sender's name.");
  if (!seller.address.trim())
    problems.push("Add the sender's address with the country.");
  if (!seller.phone.trim() && !seller.email.trim())
    problems.push("Add a phone number or email for the sender.");
  if (!consignee.name.trim()) problems.push("Add the receiver's name.");
  if (!consignee.address.trim())
    problems.push("Add the receiver's address with the country.");
  if (!consignee.phone.trim() && !consignee.email.trim())
    problems.push(
      "Add the receiver's phone or email. Couriers use it to ask about duty.",
    );
  if (!draft.number.trim()) problems.push("Add an invoice number.");
  if (!draft.date) problems.push("Add the date.");
  if (!draft.exportCountry.trim())
    problems.push("Add the country the goods leave from.");
  if (!draft.destination.trim())
    problems.push("Add the country the goods go to.");
  if (draft.incoterm && !draft.incotermPlace.trim())
    problems.push(`Add the place that goes with ${draft.incoterm}.`);

  draft.lines.forEach((line, index) => {
    const name = line.description.trim() || `item ${index + 1}`;
    const read = readGoods(line);
    if (!line.description.trim()) problems.push(`Describe item ${index + 1}.`);
    else if (isVague(line.description))
      problems.push(
        `“${name}” is too vague for customs. Say what it is, what it is made of and what it is for.`,
      );
    if (!line.origin.trim())
      problems.push(`Add the country where ${name} was made.`);
    if (line.hsCode.trim() && !isHsCode(line.hsCode))
      problems.push(`The HS code of ${name} should have 6, 8 or 10 digits.`);
    if (read.quantity.error) problems.push(`Check the quantity of ${name}.`);
    if (!read.value.value)
      problems.push(
        `Add a real value for ${name}. Customs doesn't accept zero, even for a gift or sample.`,
      );
  });

  const gross = readNumber(draft.grossWeight);
  if (!gross.value) problems.push("Add the gross weight.");
  else if (totals.netWeight > gross.value)
    problems.push("The net weight is more than the gross weight.");
  if (!readNumber(draft.packages).value)
    problems.push("Add the number of packages.");
  return problems;
};
