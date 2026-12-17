import { checkGstin, GST_STATES } from "@/lib/gstin";

import type { BaseDraft, DocumentDraft, DraftLine, Party } from "./types";

/** Most lines a document can hold; far past any real bill, and keeps a bad saved file from freezing the page. */
export const MAX_LINES = 300;

/** Colours dark enough for white text on them, and for printing. */
export const ACCENTS = [
  { value: "#1c1917", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#0f766e", label: "Teal" },
  { value: "#15803d", label: "Green" },
  { value: "#9f1239", label: "Maroon" },
  { value: "#6d28d9", label: "Purple" },
] as const;

/** A party with nothing filled in. */
export const EMPTY_PARTY: Party = {
  name: "",
  address: "",
  gstin: "",
  state: "",
  email: "",
  phone: "",
};

const EMPTY_LINE: DraftLine = {
  id: "1",
  description: "",
  details: "",
  code: "",
  quantity: "1",
  unit: "",
  rate: "",
  discount: "",
  gstRate: "18",
  box: "",
  weight: "",
};

/** A document with nothing filled in. */
export const BLANK_DRAFT: DocumentDraft = {
  mode: "gst",
  variant: "",
  currency: "INR",
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  buyer: EMPTY_PARTY,
  country: "",
  shipTo: "",
  number: "",
  date: "",
  dueDate: "",
  reference: "",
  referenceDate: "",
  reason: "",
  placeOfSupply: "",
  reverseCharge: false,
  composition: false,
  exportWithTax: false,
  lut: "",
  exchangeRate: "",
  pricesIncludeGst: false,
  roundOff: true,
  lines: [EMPTY_LINE],
  received: "",
  advance: "",
  transporter: "",
  vehicle: "",
  ewayBill: "",
  grossWeight: "",
  bank: {
    accountName: "",
    accountNumber: "",
    ifsc: "",
    swift: "",
    bankName: "",
  },
  upiId: "",
  notes: "",
  terms: "",
  accent: ACCENTS[0].value,
  copies: "single",
};

/** Makes an empty line with an id no other line has, keeping the last line's tax rate as a head start. */
export const newLine = (lines: readonly DraftLine[]): DraftLine => ({
  ...EMPTY_LINE,
  id: String(Math.max(0, ...lines.map((line) => Number(line.id) || 0)) + 1),
  gstRate: lines.at(-1)?.gstRate ?? EMPTY_LINE.gstRate,
});

/** Returns the GST state code of a party: from a valid GSTIN first, then from the state picked. */
export const partyState = (party: Party): string => {
  const fromGstin = checkGstin(party.gstin).parts?.stateCode;
  return fromGstin ?? (GST_STATES[party.state] ? party.state : "");
};

/** Writes the Indian financial year of a date in short form, e.g. "26-27" for 17 December 2026. */
export const financialYear = (isoDate: string): string => {
  const [year, month] = isoDate.split("-").map(Number);
  const start = month >= 4 ? year : year - 1;
  return `${String(start % 100).padStart(2, "0")}-${String((start + 1) % 100).padStart(2, "0")}`;
};

/** Suggests a first document number, e.g. "INV/26-27/001". */
export const firstNumber = (prefix: string, isoDate: string): string =>
  `${prefix}/${financialYear(isoDate)}/001`;

/** Adds one to the digits a number ends with, keeping its zeros: "INV/26-27/009" → "INV/26-27/010". */
export const nextNumber = (number: string): string =>
  number.replace(/\d+$/, (digits) =>
    String(BigInt(digits) + BigInt(1)).padStart(digits.length, "0"),
  );

/** Starts the next document: keeps the seller's own details and settings, and clears the rest. */
export const startNext = (
  draft: DocumentDraft,
  today: string,
): DocumentDraft => ({
  ...BLANK_DRAFT,
  mode: draft.mode,
  variant: draft.variant,
  currency: draft.currency,
  seller: draft.seller,
  logo: draft.logo,
  signature: draft.signature,
  signatory: draft.signatory,
  composition: draft.composition,
  exportWithTax: draft.exportWithTax,
  lut: draft.lut,
  pricesIncludeGst: draft.pricesIncludeGst,
  roundOff: draft.roundOff,
  bank: draft.bank,
  upiId: draft.upiId,
  terms: draft.terms,
  accent: draft.accent,
  copies: draft.copies,
  number: nextNumber(draft.number),
  date: today,
});

/** Copies values from saved data onto a template, taking only keys the template has and only matching types. */
export const mergeShape = <T extends object>(
  template: T,
  saved: unknown,
): T => {
  if (typeof saved !== "object" || saved === null) return template;
  const source = saved as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(template).map(([key, fallback]) => {
      const value = source[key];
      if (Array.isArray(fallback)) return [key, fallback];
      if (typeof fallback === "object" && fallback !== null) {
        return [key, mergeShape(fallback, value)];
      }
      return [key, typeof value === typeof fallback ? value : fallback];
    }),
  ) as T;
};

/** Keeps a value only if it is one of the allowed ones. */
export const oneOf = <T extends string>(
  value: T,
  allowed: readonly T[],
  fallback: T,
): T => (allowed.includes(value) ? value : fallback);

/** Keeps an image only if it is a PNG or JPEG data URL, the only kinds this tool makes. */
const safeImage = (value: string): string =>
  /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : "";

/** Cleans the parts every saved draft has: pictures must be ours and the colour one we offer. */
export const cleanBase = <D extends BaseDraft>(draft: D): D => ({
  ...draft,
  accent: ACCENTS.some((accent) => accent.value === draft.accent)
    ? draft.accent
    : ACCENTS[0].value,
  logo: safeImage(draft.logo),
  signature: safeImage(draft.signature),
});

/** Rebuilds saved rows on a template, with fresh ids and no more than the limit. */
export const parseRows = <R extends { id: string }>(
  template: R,
  saved: unknown,
): R[] =>
  (Array.isArray(saved) ? saved : []).slice(0, MAX_LINES).map((row, index) => ({
    ...mergeShape(template, row),
    id: String(index + 1),
  }));

/** Rebuilds a draft from saved data, dropping anything unknown or damaged; undefined when there is nothing to use. */
export const parseDraft = (saved: unknown): DocumentDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const draft = cleanBase(mergeShape(BLANK_DRAFT, saved));
  const lines = parseRows(EMPTY_LINE, (saved as { lines?: unknown }).lines);
  return {
    ...draft,
    mode: oneOf(draft.mode, ["gst", "supply", "export", "none"], "gst"),
    copies: oneOf(
      draft.copies,
      ["single", "original", "services", "goods"],
      "single",
    ),
    lines: lines.length > 0 ? lines : BLANK_DRAFT.lines,
  };
};
