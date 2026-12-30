export type IonId =
  | "calcium"
  | "magnesium"
  | "sodium"
  | "potassium"
  | "ammonium"
  | "alkalinity"
  | "chloride"
  | "sulfate"
  | "nitrate"
  | "fluoride";

type Form = {
  value: string;
  label: string;
  /** Grams for one mole of charge. */
  equivalent: number;
  /** What one mg/L adds to the dissolved solids; bicarbonate loses part of its weight when dried. */
  solids: number;
};

/** The ions that make up nearly all of a natural water, with the ways labs report them. */
export const IONS: readonly {
  id: IonId;
  label: string;
  side: "cation" | "anion";
  forms: readonly Form[];
}[] = [
  {
    id: "calcium",
    label: "Calcium",
    side: "cation",
    forms: [
      { value: "ion", label: "as Ca", equivalent: 40.078 / 2, solids: 1 },
      {
        value: "carbonate",
        label: "as CaCO₃",
        equivalent: 100.086 / 2,
        solids: 40.078 / 100.086,
      },
    ],
  },
  {
    id: "magnesium",
    label: "Magnesium",
    side: "cation",
    forms: [
      { value: "ion", label: "as Mg", equivalent: 24.305 / 2, solids: 1 },
      {
        value: "carbonate",
        label: "as CaCO₃",
        equivalent: 100.086 / 2,
        solids: 24.305 / 100.086,
      },
    ],
  },
  {
    id: "sodium",
    label: "Sodium",
    side: "cation",
    forms: [{ value: "ion", label: "as Na", equivalent: 22.99, solids: 1 }],
  },
  {
    id: "potassium",
    label: "Potassium",
    side: "cation",
    forms: [{ value: "ion", label: "as K", equivalent: 39.098, solids: 1 }],
  },
  {
    id: "ammonium",
    label: "Ammonium",
    side: "cation",
    forms: [
      { value: "ion", label: "as NH₄", equivalent: 18.039, solids: 1 },
      {
        value: "nitrogen",
        label: "as N",
        equivalent: 14.007,
        solids: 18.039 / 14.007,
      },
    ],
  },
  {
    id: "alkalinity",
    label: "Alkalinity",
    side: "anion",
    forms: [
      {
        value: "carbonate",
        label: "as CaCO₃",
        equivalent: 100.086 / 2,
        solids: 0.6,
      },
      {
        value: "bicarbonate",
        label: "as HCO₃",
        equivalent: 61.016,
        solids: 0.6 * (100.086 / 2 / 61.016),
      },
    ],
  },
  {
    id: "chloride",
    label: "Chloride",
    side: "anion",
    forms: [{ value: "ion", label: "as Cl", equivalent: 35.45, solids: 1 }],
  },
  {
    id: "sulfate",
    label: "Sulphate",
    side: "anion",
    forms: [{ value: "ion", label: "as SO₄", equivalent: 48.03, solids: 1 }],
  },
  {
    id: "nitrate",
    label: "Nitrate",
    side: "anion",
    forms: [
      { value: "ion", label: "as NO₃", equivalent: 62.004, solids: 1 },
      {
        value: "nitrogen",
        label: "as N",
        equivalent: 14.007,
        solids: 62.004 / 14.007,
      },
    ],
  },
  {
    id: "fluoride",
    label: "Fluoride",
    side: "anion",
    forms: [{ value: "ion", label: "as F", equivalent: 18.998, solids: 1 }],
  },
];

export type Amount = { id: IonId; form: string; value: number };

/** Adds up the charges of an analysis, in meq/L, and the solids they would leave behind. */
export const sumIons = (amounts: readonly Amount[]) => {
  const lines = amounts.map(({ id, form, value }) => {
    const ion = IONS.find((one) => one.id === id)!;
    const { equivalent, solids, label } =
      ion.forms.find((one) => one.value === form) ?? ion.forms[0];
    return {
      label: `${ion.label} ${label}`,
      side: ion.side,
      value,
      charge: value / equivalent,
      solids: value * solids,
    };
  });
  /** Adds up one side. */
  const total = (side: "cation" | "anion") =>
    lines
      .filter((line) => line.side === side)
      .reduce((sum, { charge }) => sum + charge, 0);
  return {
    lines,
    cations: total("cation"),
    anions: total("anion"),
    solids: lines.reduce((sum, line) => sum + line.solids, 0),
  };
};

/**
 * Compares both sides as Standard Methods 1030 E does for clean water: within 0.2 meq/L up to 3 meq/L of
 * anions, 2% up to 10 and 5% above. Positive means too many cations.
 */
export const readBalance = (cations: number, anions: number) => {
  const percent = ((cations - anions) / (cations + anions)) * 100;
  const isSmall = anions <= 3;
  const limit = isSmall ? 0.2 : anions <= 10 ? 2 : 5;
  const off = isSmall ? Math.abs(cations - anions) : Math.abs(percent);
  return {
    percent,
    limit,
    unit: isSmall ? "meq/L" : "%",
    // A hair of room, so that a difference of exactly 0.2 isn't lost to binary fractions.
    fits: off <= limit + 1e-9,
  };
};

/** Compares a sum of charges with the conductivity in µS/cm; near 1 is right for ordinary water. */
export const againstConductivity = (
  charges: number,
  conductivity: number,
): number => (charges * 100) / conductivity;
