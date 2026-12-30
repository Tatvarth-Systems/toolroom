import { formatNumber, parseAmount } from "@/lib/money";

import { calculateMass } from "../molar-mass-calculator/logic";

export type SubstanceResult = {
  /** Molar mass in g/mol. */
  mass?: number;
  /** What to call it in a sentence: a name, a formula, or "the substance" when only a number was typed. */
  name: string;
  /** What the page understood, for the line below the field. */
  hint?: string;
  error?: string;
};

/** Starts a name with a small letter for use in a sentence, but leaves names such as EDTA or HEPES. */
const inSentence = (name: string): string =>
  /^[A-Z][a-z]/.test(name) ? name[0].toLowerCase() + name.slice(1) : name;

/** Reads a substance typed as a formula, a common name or simply its molar mass. */
export const readSubstance = (text: string): SubstanceResult => {
  const nameless = "the substance";
  const typed = parseAmount(text);
  if (typed !== undefined)
    return typed > 0 && typed < 1e7
      ? {
          mass: typed,
          name: nameless,
          hint: "Used as the molar mass in g/mol",
        }
      : { name: nameless, error: "A molar mass has to be more than 0" };
  const { mass, formula, reagent, error } = calculateMass(text);
  if (!mass || !formula) return { name: nameless, error };
  const each = mass / formula.coefficient;
  return {
    mass: each,
    name: reagent ? inSentence(reagent.name) : formula.pretty,
    hint: `${formula.pretty}, ${formatNumber(each, 3)} g/mol${reagent ? `, ${inSentence(reagent.name)}` : ""}`,
  };
};
