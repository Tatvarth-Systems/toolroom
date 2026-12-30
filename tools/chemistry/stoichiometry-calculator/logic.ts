import { molarMass } from "../_kit/formula";
import type { Equation, Substance } from "../chemical-equation-balancer/logic";

export const AMOUNT_UNITS = [
  { value: "g", label: "g" },
  { value: "mg", label: "mg" },
  { value: "kg", label: "kg" },
  { value: "mol", label: "mol" },
  { value: "mmol", label: "mmol" },
] as const;

export type AmountUnit = (typeof AMOUNT_UNITS)[number]["value"];

/** Grams or moles in one unit. */
const UNIT_SIZE: Readonly<Record<AmountUnit, number>> = {
  g: 1,
  mg: 0.001,
  kg: 1000,
  mol: 1,
  mmol: 0.001,
};

/** Turns an amount into moles, counting only the pure share of it. */
export const toMoles = (
  amount: number,
  unit: AmountUnit,
  mass: number,
  purity = 100,
): number => {
  const size = amount * UNIT_SIZE[unit] * (purity / 100);
  return unit === "mol" || unit === "mmol" ? size : size / mass;
};

export type Used = {
  substance: Substance;
  /** The number in front of it in the balanced equation. */
  number: number;
  /** Molar mass in g/mol. */
  mass: number;
  /** What there is, in moles; undefined when there is plenty of it. */
  given?: number;
  /** What the reaction uses, in moles. */
  used: number;
  /** What is left over, in moles; undefined when there is plenty of it. */
  left?: number;
  isLimiting: boolean;
};

export type Made = {
  substance: Substance;
  number: number;
  mass: number;
  moles: number;
};

export type Outcome = { reactants: Used[]; products: Made[]; extent: number };

/**
 * Works out what a reaction uses and makes when it runs until a starting material is gone.
 * `given` holds the moles of each reactant, undefined for those in excess.
 */
export const react = (
  { left, right }: Equation,
  answer: readonly number[],
  given: readonly (number | undefined)[],
): Outcome | undefined => {
  const extents = given.flatMap((moles, index) =>
    moles === undefined ? [] : moles / answer[index],
  );
  if (!extents.length) return undefined;
  const extent = Math.min(...extents);
  return {
    extent,
    reactants: left.map((substance, index) => {
      const moles = given[index];
      const used = extent * answer[index];
      // Amounts that run out together differ by a rounding error at most.
      const isLimiting =
        moles !== undefined && moles - used <= Math.abs(moles) * 1e-9;
      return {
        substance,
        number: answer[index],
        mass: molarMass(substance.counts),
        given: moles,
        used,
        left: moles === undefined ? undefined : isLimiting ? 0 : moles - used,
        isLimiting,
      };
    }),
    products: right.map((substance, index) => ({
      substance,
      number: answer[index + left.length],
      mass: molarMass(substance.counts),
      moles: extent * answer[index + left.length],
    })),
  };
};
