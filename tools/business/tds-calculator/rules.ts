/**
 * TDS on payments to residents for tax year 2026-27 (1 April 2026 to 31 March 2027).
 *
 * Read from section 393 of the Income-tax Act, 2025, as passed by Parliament and amended by the
 * Finance Act, 2026, and from Part II of the First Schedule to the Finance Act for "rates in force".
 * Checked on 30 December 2026 on incometaxindia.gov.in.
 */
export const TDS_TAX_YEAR = "2026-27";

/** Whether the person being paid is an individual or HUF, or anything else. */
export type Payee = "individual" | "other";

/** How the limit works: on the year's total, the year's excess, one month's rent, or a property deal. */
export type TdsBasis = "year" | "excess" | "rent" | "property";

export type TdsRule = {
  id: string;
  /** Wording for the dropdown. */
  name: string;
  group: string;
  /** Place in the Income-tax Act, 2025. */
  section: string;
  /** The 1961 Act section people still search and file by. */
  oldSection: string;
  rate: Readonly<Record<Payee, number>>;
  basis: TdsBasis;
  /** No TDS until payments pass this; 0 means TDS from the first rupee. */
  limit: number;
  /** Yearly limit for individuals and HUFs who have given a PAN, when it differs from `limit`. */
  individualLimit?: number;
  /** A single bill above this is caught even when the year's total is not. */
  singleLimit?: number;
  /** Rate when the payee gives no PAN; the higher of this and the normal rate applies. */
  noPanRate: 5 | 20;
  /** Who has to deduct. */
  payer: string;
  /** Whether bills of this kind normally carry GST. */
  gst: boolean;
  note?: string;
};

const SPECIFIED_PERSON =
  "Companies, firms, trusts and others. Individuals and HUFs only if last year's turnover was over ₹1 crore in business, or ₹50 lakh in a profession.";

/** The same rate for every kind of payee. */
const flat = (rate: number): TdsRule["rate"] => ({
  individual: rate,
  other: rate,
});

export const TDS_RULES: readonly TdsRule[] = [
  {
    id: "contractor",
    name: "Contractor, transport, advertising or labour",
    group: "Services",
    section: "393(1), Sl. No. 6(i)",
    oldSection: "194C",
    rate: { individual: 1, other: 2 },
    basis: "year",
    limit: 100_000,
    singleLimit: 30_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
    note: "Transporters with ten or fewer goods carriages who give you their PAN and a declaration are paid without TDS.",
  },
  {
    id: "professional",
    name: "Professional fees (CA, lawyer, doctor, designer)",
    group: "Services",
    section: "393(1), Sl. No. 6(iii)",
    oldSection: "194J",
    rate: flat(10),
    basis: "year",
    limit: 50_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
  },
  {
    id: "technical",
    name: "Technical services or call centre",
    group: "Services",
    section: "393(1), Sl. No. 6(iii)",
    oldSection: "194J",
    rate: flat(2),
    basis: "year",
    limit: 50_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
    note: "Professional fees are 10%. If the work needs a professional's own judgement, use that instead.",
  },
  {
    id: "royalty",
    name: "Royalty (other than films)",
    group: "Services",
    section: "393(1), Sl. No. 6(iii)",
    oldSection: "194J",
    rate: flat(10),
    basis: "year",
    limit: 50_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
  },
  {
    id: "director",
    name: "Director's fees or commission (not salary)",
    group: "Services",
    section: "393(1), Sl. No. 6(iii)",
    oldSection: "194J",
    rate: flat(10),
    basis: "year",
    limit: 0,
    noPanRate: 20,
    payer: "The company paying its director.",
    gst: false,
  },
  {
    id: "individual-payer",
    name: "Contract, professional fee or commission, paid by an individual or HUF",
    group: "Services",
    section: "393(1), Sl. No. 6(ii)",
    oldSection: "194M",
    rate: flat(2),
    basis: "year",
    limit: 5_000_000,
    noPanRate: 20,
    payer:
      "Individuals and HUFs below the turnover limit for normal TDS, including for personal work such as building a house.",
    gst: true,
  },
  {
    id: "commission",
    name: "Commission or brokerage (not insurance)",
    group: "Commission and interest",
    section: "393(1), Sl. No. 1(ii)",
    oldSection: "194H",
    rate: flat(2),
    basis: "year",
    limit: 20_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
  },
  {
    id: "interest",
    name: "Interest on loans and deposits, paid by a business",
    group: "Commission and interest",
    section: "393(1), Sl. No. 5(iii)",
    oldSection: "194A",
    rate: flat(10),
    basis: "year",
    limit: 10_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: false,
    note: "Interest paid to a bank, or to an insurance company, has no TDS.",
  },
  {
    id: "bank-interest",
    name: "Bank, co-operative bank or post office interest",
    group: "Commission and interest",
    section: "393(1), Sl. No. 5(ii)",
    oldSection: "194A",
    rate: flat(10),
    basis: "year",
    limit: 50_000,
    noPanRate: 20,
    payer: "The bank or post office. You don't deduct this yourself.",
    gst: false,
  },
  {
    id: "bank-interest-senior",
    name: "Bank or post office interest to a senior citizen",
    group: "Commission and interest",
    section: "393(1), Sl. No. 5(ii)",
    oldSection: "194A",
    rate: flat(10),
    basis: "year",
    limit: 100_000,
    noPanRate: 20,
    payer: "The bank or post office. You don't deduct this yourself.",
    gst: false,
  },
  {
    id: "rent-building",
    name: "Rent of land, building or furniture",
    group: "Rent and property",
    section: "393(1), Sl. No. 2(ii)",
    oldSection: "194-I",
    rate: flat(10),
    basis: "rent",
    limit: 50_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
  },
  {
    id: "rent-machinery",
    name: "Rent of machinery, plant or equipment",
    group: "Rent and property",
    section: "393(1), Sl. No. 2(ii)",
    oldSection: "194-I",
    rate: flat(2),
    basis: "rent",
    limit: 50_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: true,
  },
  {
    id: "rent-individual",
    name: "Rent paid by an individual or HUF",
    group: "Rent and property",
    section: "393(1), Sl. No. 2(i)",
    oldSection: "194-IB",
    rate: flat(2),
    basis: "rent",
    limit: 50_000,
    noPanRate: 20,
    payer:
      "Individuals and HUFs below the turnover limit for normal TDS, such as a salaried tenant.",
    gst: false,
    note: "Deduct once, in the last month of the tax year or of the tenancy, on all the rent for that period.",
  },
  {
    id: "property",
    name: "Buying land, a flat or a building",
    group: "Rent and property",
    section: "393(1), Sl. No. 3(i)",
    oldSection: "194-IA",
    rate: flat(1),
    basis: "property",
    limit: 5_000_000,
    noPanRate: 20,
    payer: "Any buyer. Farm land is left out.",
    gst: false,
    note: "The ₹50 lakh limit looks at the whole property, even when there are several buyers or sellers.",
  },
  {
    id: "goods",
    name: "Purchase of goods",
    group: "Goods, partners and perks",
    section: "393(1), Sl. No. 8(ii)",
    oldSection: "194Q",
    rate: flat(0.1),
    basis: "excess",
    limit: 5_000_000,
    noPanRate: 5,
    payer: "Buyers whose turnover last year was over ₹10 crore.",
    gst: true,
    note: "Tax is only on the part above ₹50 lakh from the same seller in the year.",
  },
  {
    id: "marketplace",
    name: "Online marketplace paying its sellers",
    group: "Goods, partners and perks",
    section: "393(1), Sl. No. 8(v)",
    oldSection: "194-O",
    rate: flat(0.1),
    basis: "year",
    limit: 0,
    individualLimit: 500_000,
    noPanRate: 5,
    payer: "The marketplace, on gross sales through it.",
    gst: false,
    note: "Individual and HUF sellers who have given a PAN or Aadhaar are left out while their sales stay within ₹5 lakh in the year.",
  },
  {
    id: "partner",
    name: "Partner's salary, interest or commission from the firm",
    group: "Goods, partners and perks",
    section: "393(3), Sl. No. 7",
    oldSection: "194T",
    rate: flat(10),
    basis: "year",
    limit: 20_000,
    noPanRate: 20,
    payer: "The partnership firm or LLP.",
    gst: false,
    note: "Credits to the partner's capital account count too.",
  },
  {
    id: "perk",
    name: "Gifts and perks to dealers, agents or influencers",
    group: "Goods, partners and perks",
    section: "393(1), Sl. No. 8(iv)",
    oldSection: "194R",
    rate: flat(10),
    basis: "year",
    limit: 20_000,
    noPanRate: 20,
    payer: SPECIFIED_PERSON,
    gst: false,
    note: "Use the value of the gift. If it isn't in cash, make sure the tax is paid before you hand it over.",
  },
];

/** Dropdown groups in the order they first appear. */
export const TDS_GROUPS: readonly string[] = [
  ...new Set(TDS_RULES.map((rule) => rule.group)),
];

/** Finds a rule by id, falling back to the first. */
export const findTdsRule = (id: string): TdsRule =>
  TDS_RULES.find((rule) => rule.id === id) ?? TDS_RULES[0];
