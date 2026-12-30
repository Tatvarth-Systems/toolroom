/**
 * Conversions of the gas trade in India, from page 34 of PPAC's Snapshot of India's Oil and Gas data
 * (February 2023), read on 2026-12-30: 25.2 SCM of 10,000 kcal make 1 MMBtu, the net calorific value
 * is 90% of the gross one, 1 SCM is 35.31 cubic feet, and 1 tonne of LNG is 1,325 SCM.
 */
export const KCAL_PER_MMBTU = 252_000;
export const NET_SHARE = 0.9;
export const CUBIC_FEET = 35.31;
export const SCM_PER_TONNE = 1325;

/** Megajoules in a kcal, so that 252,000 kcal are exactly 1 MMBtu of 1,055.05585 MJ. */
export const MEGAJOULES = 1055.05585 / KCAL_PER_MMBTU;

export const UNITS = [
  { value: "scm", label: "SCM (standard m³)" },
  { value: "mmbtu", label: "MMBtu" },
  { value: "kg", label: "Kilograms, as CNG" },
  { value: "t", label: "Tonnes, as LNG" },
  { value: "scf", label: "Cubic feet (scf)" },
  { value: "gcal", label: "Gcal" },
  { value: "gj", label: "GJ" },
  { value: "kwh", label: "kWh of heat" },
] as const;
export type GasUnit = (typeof UNITS)[number]["value"];

export type Gas = {
  /** Gross calorific value in kcal per SCM. */
  gross: number;
  /** Kilograms in one SCM. */
  density: number;
};

/** Returns how much of each unit one SCM is, with heat by the gross calorific value. */
export const perScm = ({ gross, density }: Gas): Record<GasUnit, number> => ({
  scm: 1,
  mmbtu: gross / KCAL_PER_MMBTU,
  kg: density,
  t: density / 1000,
  scf: CUBIC_FEET,
  gcal: gross / 1e6,
  gj: (gross * MEGAJOULES) / 1000,
  kwh: (gross * MEGAJOULES) / 3.6,
});

/** Turns an amount of gas into every unit. */
export const convertGas = (
  amount: number,
  unit: GasUnit,
  gas: Gas,
): Record<GasUnit, number> => {
  const factors = perScm(gas);
  const scm = amount / factors[unit];
  return Object.fromEntries(
    UNITS.map(({ value }) => [value, scm * factors[value]]),
  ) as Record<GasUnit, number>;
};

export type PriceBasis = "scm" | "gross" | "net";

/** Works out a gas bill from the volume, the price and its basis, with charges and tax. */
export const gasBill = ({
  scm,
  gross,
  price,
  basis,
  fixed,
  tax,
}: {
  scm: number;
  gross: number;
  price: number;
  basis: PriceBasis;
  /** Fixed charges before tax. */
  fixed: number;
  /** Percent on everything. */
  tax: number;
}) => {
  const value = basis === "net" ? gross * NET_SHARE : gross;
  const quantity = basis === "scm" ? scm : (scm * value) / KCAL_PER_MMBTU;
  const gas = quantity * price;
  const taxed = ((gas + fixed) * tax) / 100;
  return { value, quantity, gas, taxed, total: gas + fixed + taxed };
};
