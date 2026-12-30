import { findElement } from "../_kit/atomic-weights";
import { molarMass, parseFormula, type Formula } from "../_kit/formula";
import { findByName, REAGENTS, type Reagent } from "../_kit/reagents";

export type Share = {
  symbol: string;
  name: string;
  count: number;
  weight: number;
  /** Grams of the element in one mole. */
  mass: number;
  /** Share of the total mass in percent. */
  percent: number;
};

export type MassResult = {
  formula?: Formula;
  /** The known chemical with this name or formula. */
  reagent?: Reagent;
  mass?: number;
  shares?: Share[];
  /** Elements without a stable isotope, whose weight is only a mass number. */
  unstable?: string[];
  error?: string;
};

const COMMON = new Map(
  REAGENTS.map((reagent) => [
    parseFormula(reagent.formula).formula?.pretty,
    reagent,
  ]),
);

/** Works out the molar mass and the share of each element from a formula or the name of a common chemical. */
export const calculateMass = (text: string): MassResult => {
  if (!text.trim()) return {};
  const named = findByName(text);
  const { formula, error } = parseFormula(named?.formula ?? text);
  if (!formula)
    return {
      error: /^[a-z\s]{6,}$/i.test(text.trim())
        ? "That name isn't in the list of common chemicals. Type the formula instead."
        : error,
    };
  const mass = molarMass(formula.counts);
  const parts = Object.entries(formula.counts).flatMap(([symbol, count]) => {
    const element = findElement(symbol);
    return element ? [{ element, count }] : [];
  });
  return {
    formula,
    reagent: named ?? COMMON.get(formula.pretty),
    mass,
    shares: parts.map(({ element, count }) => ({
      symbol: element.symbol,
      name: element.name,
      count,
      weight: element.weight,
      mass: element.weight * count,
      percent: (element.weight * count * 100) / mass,
    })),
    unstable: parts
      .filter(({ element }) => element.isotope)
      .map(({ element }) => element.name),
  };
};
