import { BILLING_CURRENCIES, paperFor } from "../_billing/regions";
import {
  BLANK_DRAFT,
  cleanBase,
  EMPTY_PARTY,
  mergeShape,
  oneOf,
  parseRows,
} from "../_documents/draft";
import { INCOTERMS, REASONS, type CustomsDraft, type GoodsLine } from "./logic";

/** Statement at the foot of the invoice; it can be changed. */
const DECLARATION =
  "I declare that the information on this invoice is true and correct and that the contents of this shipment are as stated above.";

const EMPTY_GOODS: GoodsLine = {
  id: "1",
  description: "",
  details: "",
  hsCode: "",
  origin: "",
  quantity: "1",
  unit: "",
  value: "",
  weight: "",
};

/** Makes an empty line with an id no other line has, keeping the last line's origin as a head start. */
export const newGoods = (lines: readonly GoodsLine[]): GoodsLine => ({
  ...EMPTY_GOODS,
  id: String(Math.max(0, ...lines.map((line) => Number(line.id) || 0)) + 1),
  origin: lines.at(-1)?.origin ?? "",
});

/** An empty customs invoice for the place where a currency is used. */
export const blankCustoms = (currency: string): CustomsDraft => ({
  seller: EMPTY_PARTY,
  logo: "",
  signature: "",
  signatory: "",
  accent: BLANK_DRAFT.accent,
  date: "",
  paper: paperFor(currency),
  currency,
  taxNumber: "",
  consignee: EMPTY_PARTY,
  consigneeTaxNumber: "",
  importer: "",
  number: "",
  reference: "",
  tracking: "",
  exportCountry: "",
  destination: "",
  reason: REASONS[0],
  incoterm: "",
  incotermPlace: "",
  lines: [EMPTY_GOODS],
  freight: "",
  insurance: "",
  other: "",
  packages: "1",
  grossWeight: "",
  weightUnit: currency === "USD" ? "lb" : "kg",
  notes: "",
  declaration: DECLARATION,
});

/** Made up, like every example. */
export const EXAMPLE: CustomsDraft = {
  ...blankCustoms("USD"),
  accent: "#1d4ed8",
  seller: {
    ...EMPTY_PARTY,
    name: "Pine Hollow Pottery",
    address: "77 Example Road\nPortland, OR 97201\nUnited States",
    phone: "+1 503 555 0100",
    email: "studio@pinehollow.example",
  },
  signatory: "Studio manager",
  taxNumber: "EIN 00-0000000",
  consignee: {
    ...EMPTY_PARTY,
    name: "Lichthof Interiors GmbH",
    address: "Musterstraße 12\n10115 Berlin\nGermany",
    phone: "+49 30 0000 0000",
  },
  consigneeTaxNumber: "EORI DE000000000000000",
  date: "2026-12-29",
  number: "CI-021",
  reference: "PO 4410",
  exportCountry: "United States",
  destination: "Germany",
  incoterm: "DAP",
  incotermPlace: "Berlin",
  lines: [
    {
      id: "1",
      description: "Stoneware mugs, glazed",
      details: "Ceramic tableware for household use, 350 ml",
      hsCode: "6912.00",
      origin: "United States",
      quantity: "48",
      unit: "pcs",
      value: "14.50",
      weight: "42",
    },
    {
      id: "2",
      description: "Linen tea towels, printed",
      details: "100% flax, woven, 50 × 70 cm",
      hsCode: "6302.99",
      origin: "Portugal",
      quantity: "30",
      unit: "pcs",
      value: "9",
      weight: "7",
    },
  ],
  freight: "118",
  insurance: "12",
  packages: "2",
  grossWeight: "58",
};

/** Rebuilds a draft from saved data, dropping anything unknown or damaged; undefined when there is nothing to use. */
export const parseCustoms = (
  saved: unknown,
  home: string,
): CustomsDraft | undefined => {
  if (typeof saved !== "object" || saved === null) return undefined;
  const source = saved as Partial<Record<keyof CustomsDraft, unknown>>;
  const currency =
    BILLING_CURRENCIES.find((code) => code === source.currency) ?? home;
  const blank = blankCustoms(currency);
  const draft = cleanBase(mergeShape(blank, saved));
  const lines = parseRows(EMPTY_GOODS, source.lines);
  return {
    ...draft,
    currency,
    paper: oneOf(draft.paper, ["a4", "letter"], blank.paper),
    weightUnit: oneOf(draft.weightUnit, ["kg", "lb"], blank.weightUnit),
    reason: oneOf<string>(draft.reason, REASONS, REASONS[0]),
    incoterm: oneOf<string>(
      draft.incoterm,
      INCOTERMS.map(({ value }) => value),
      "",
    ),
    lines: lines.length > 0 ? lines : blank.lines,
  };
};
