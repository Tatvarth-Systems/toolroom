import { taxByBand, type Band, type BandTax } from "../_kit/uk";

export type Nation = "england" | "scotland" | "wales";
export type Buyer = "home" | "first" | "additional";

/** Homes under this price never carry a surcharge. */
export const SURCHARGE_FROM = 40_000;
/** Highest price at which first-time buyers in England and Northern Ireland get relief. */
export const FIRST_TIME_LIMIT = 500_000;

/** Builds bands from pairs of an upper limit and a rate. */
const bands = (...steps: readonly [upTo: number, rate: number][]): Band[] =>
  steps.map(([upTo, rate]) => ({ name: "", upTo, rate }));

/** SDLT for England and Northern Ireland. Source: GOV.UK, checked 29 December 2026. */
export const SDLT = bands(
  [125_000, 0],
  [250_000, 2],
  [925_000, 5],
  [1_500_000, 10],
  [Infinity, 12],
);
const SDLT_FIRST = bands([300_000, 0], [500_000, 5]);
export const SDLT_ADDITIONAL = 5;
export const SDLT_NON_RESIDENT = 2;

/** LBTT for Scotland. Source: Revenue Scotland and the Scottish Budget 2027-28, checked 29 December 2026. */
export const LBTT = bands(
  [145_000, 0],
  [250_000, 2],
  [325_000, 5],
  [750_000, 10],
  [Infinity, 12],
);
const LBTT_FIRST: readonly Band[] = [
  { ...LBTT[0], upTo: 175_000 },
  ...LBTT.slice(1),
];
/** Additional Dwelling Supplement, on the whole price. */
export const ADS = 8;

/** LTT for Wales. Source: gov.wales, checked 29 December 2026. */
export const LTT = bands(
  [225_000, 0],
  [400_000, 6],
  [750_000, 7.5],
  [1_500_000, 10],
  [Infinity, 12],
);
/** LTT when the buyer keeps another home. */
export const LTT_HIGHER = bands(
  [180_000, 5],
  [250_000, 8.5],
  [400_000, 10],
  [750_000, 12.5],
  [1_500_000, 15],
  [Infinity, 17],
);

/** Name of the tax in each nation. */
export const TAX_NAMES: Readonly<Record<Nation, string>> = {
  england: "Stamp Duty Land Tax",
  scotland: "Land and Buildings Transaction Tax",
  wales: "Land Transaction Tax",
};

export type StampDutyInput = {
  nation: Nation;
  buyer: Buyer;
  price: number;
  /** Counts in England and Northern Ireland only. */
  nonResident: boolean;
};

export type StampDutyResult = {
  bands: BandTax[];
  /** Scotland's supplement, on top of the bands. */
  supplement: number;
  total: number;
  /** Tax as a share of the price, in percent. */
  effective: number;
  /** Whether a first-time buyer got relief. */
  relief: boolean;
};

/** Picks the bands that apply, with any surcharge added to every rate. */
const bandsFor = ({
  nation,
  buyer,
  price,
  nonResident,
}: StampDutyInput): { bands: readonly Band[]; relief: boolean } => {
  const charged = price >= SURCHARGE_FROM;
  if (nation === "wales")
    return {
      bands: buyer === "additional" && charged ? LTT_HIGHER : LTT,
      relief: false,
    };
  if (nation === "scotland")
    return buyer === "first"
      ? { bands: LBTT_FIRST, relief: price > LBTT[0].upTo }
      : { bands: LBTT, relief: false };
  const first = buyer === "first" && price <= FIRST_TIME_LIMIT;
  const extra = charged
    ? (buyer === "additional" ? SDLT_ADDITIONAL : 0) +
      (nonResident ? SDLT_NON_RESIDENT : 0)
    : 0;
  return {
    bands: (first ? SDLT_FIRST : SDLT).map((band) => ({
      ...band,
      rate: band.rate + extra,
    })),
    relief: first && price > SDLT[0].upTo,
  };
};

/** Works out the tax on buying a home, dropping pence in each band as the official calculators do. */
export const calculateStampDuty = (input: StampDutyInput): StampDutyResult => {
  const { nation, buyer, price } = input;
  const chosen = bandsFor(input);
  const parts = taxByBand(price, chosen.bands).map((part) => ({
    ...part,
    tax: Math.floor(part.tax + 1e-6),
  }));
  const supplement =
    nation === "scotland" && buyer === "additional" && price >= SURCHARGE_FROM
      ? Math.floor((price * ADS) / 100 + 1e-6)
      : 0;
  const total = parts.reduce((sum, { tax }) => sum + tax, 0) + supplement;
  return {
    bands: parts,
    supplement,
    total,
    effective: price > 0 ? (total / price) * 100 : 0,
    relief: chosen.relief,
  };
};
