import { KCAL_PER_MMBTU, NET_SHARE } from "../natural-gas-converter/logic";

/** Kilojoules in a kcal, as the gas trade counts them. */
const KILOJOULES = 1055055.85 / KCAL_PER_MMBTU;

/** Turns MJ into kcal. */
const kcal = (megajoules: number): number => (megajoules * 1000) / KILOJOULES;

/**
 * Fuels with the net heat of one unit in kcal and the CO₂ in kg for each GJ of net heat. Heat and CO₂
 * of LPG, furnace oil and diesel are the 2006 defaults of the IPCC, as listed in annex VI of EU
 * Regulation 2018/2066, read on 2026-12-30. Diesel is taken at 0.83 kg a litre.
 */
export const FUELS = [
  {
    value: "gas",
    label: "Natural gas (PNG)",
    unit: "SCM",
    heat: 10_000 * NET_SHARE,
    carbon: 56.1,
    efficiency: 88,
    price: 48,
  },
  {
    value: "lpg",
    label: "LPG",
    unit: "kg",
    heat: kcal(47.3),
    carbon: 63.1,
    efficiency: 88,
    price: 65,
  },
  {
    value: "fo",
    label: "Furnace oil",
    unit: "kg",
    heat: kcal(40.4),
    carbon: 77.4,
    efficiency: 85,
    price: 52,
  },
  {
    value: "diesel",
    label: "Diesel",
    unit: "litre",
    heat: kcal(43 * 0.83),
    carbon: 74.1,
    efficiency: 87,
    price: 90,
  },
  {
    value: "coal",
    label: "Coal",
    unit: "kg",
    heat: 4000,
    carbon: 94.6,
    efficiency: 72,
    price: 9,
  },
  {
    value: "power",
    label: "Electricity",
    unit: "kWh",
    heat: 3600 / KILOJOULES,
    carbon: undefined,
    efficiency: 98,
    price: 8,
  },
] as const;
export type FuelName = (typeof FUELS)[number]["value"];

export type Fuel = {
  /** Price of one unit. */
  price: number;
  /** Net heat of one unit in kcal. */
  heat: number;
  /** Percent of the net heat that is used. */
  efficiency: number;
  carbon?: number;
};

/** Returns the useful heat of one unit in kcal. */
export const usefulHeat = ({ heat, efficiency }: Fuel): number =>
  (heat * efficiency) / 100;

/** Returns the cost of a million kcal of useful heat. */
export const costOfHeat = (fuel: Fuel): number =>
  (fuel.price * 1e6) / usefulHeat(fuel);

/** Compares a fuel with the one in use, for the same useful heat. */
export const compareFuel = (fuel: Fuel, now: Fuel, amount: number) => {
  const heat = amount * usefulHeat(now);
  const units = heat / usefulHeat(fuel);
  return {
    units,
    cost: units * fuel.price,
    /** Price at which the fuel costs as much as the one in use. */
    parity: (amount * now.price) / units,
    /** Tonnes of CO₂. */
    carbon:
      fuel.carbon === undefined
        ? undefined
        : (units * fuel.heat * KILOJOULES * fuel.carbon) / 1e9,
  };
};
