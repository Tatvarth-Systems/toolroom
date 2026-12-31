/**
 * Limits for drinking water, read on 2026-12-30.
 *
 * - `is`: IS 10500:2012 (second revision, reaffirmed 2023) with Amendments 1 to 4. BIS's own portal lists
 *   this edition and these four amendments, and no newer edition.
 * - `who`: Guidelines for drinking-water quality, 4th edition with the 1st and 2nd addenda, Table A3.3. WHO's
 *   list of changes for the 3rd addendum (June 2026) names no new value for these chemicals.
 * - `epa`: US national primary and secondary regulations.
 * - `eu`: Directive (EU) 2020/2184, Annex I.
 */
export const STANDARDS = [
  { value: "is", label: "India: IS 10500:2012", short: "IS 10500" },
  { value: "who", label: "WHO guideline values", short: "WHO" },
  { value: "epa", label: "United States: EPA", short: "US EPA" },
  { value: "eu", label: "European Union: 2020/2184", short: "EU" },
] as const;

export type StandardId = (typeof STANDARDS)[number]["value"];

export type Limit = {
  max?: number;
  min?: number;
  /** India only: what may still be tolerated where there is no other source. */
  relaxed?: number;
  /** A sentence that belongs to the limit. */
  note?: string;
};

export type Parameter = {
  id: string;
  label: string;
  /** The unit that the limits are in; none for pH. */
  unit: "" | "mg/L" | "NTU" | "Hazen" | "µS/cm" | "in 100 mL";
  /** Other ways to report it, with the factor that turns them into `unit`. */
  forms?: readonly { value: string; label: string; size: number }[];
  limits: Partial<Record<StandardId, Limit>>;
};

const SECONDARY =
  "A US secondary standard for taste, colour or staining, not a legal duty.";
const INDICATOR = "An indicator value in the EU, not a health limit.";
const PROVISIONAL = "WHO calls its value provisional.";

/** Grams of nitrate, nitrite and ammonium that hold one gram of nitrogen. */
export const NITRATE = 62.004 / 14.007;
export const NITRITE = 46.005 / 14.007;
const AMMONIUM = 18.039 / 14.007;

export const PARAMETERS: readonly Parameter[] = [
  {
    id: "ph",
    label: "pH",
    unit: "",
    limits: {
      is: { min: 6.5, max: 8.5 },
      epa: { min: 6.5, max: 8.5, note: SECONDARY },
      eu: { min: 6.5, max: 9.5, note: INDICATOR },
    },
  },
  {
    id: "colour",
    label: "Colour",
    unit: "Hazen",
    limits: {
      is: { max: 5, relaxed: 15 },
      epa: { max: 15, note: SECONDARY },
    },
  },
  {
    id: "turbidity",
    label: "Turbidity",
    unit: "NTU",
    limits: { is: { max: 1, relaxed: 5 } },
  },
  {
    id: "tds",
    label: "Total dissolved solids (TDS)",
    unit: "mg/L",
    limits: {
      is: { max: 500, relaxed: 2000 },
      epa: { max: 500, note: SECONDARY },
    },
  },
  {
    id: "conductivity",
    label: "Conductivity",
    unit: "µS/cm",
    limits: {
      eu: { max: 2500, note: `${INDICATOR} It applies at 20°C.` },
    },
  },
  {
    id: "hardness",
    label: "Total hardness (as CaCO₃)",
    unit: "mg/L",
    limits: { is: { max: 200, relaxed: 600 } },
  },
  {
    id: "alkalinity",
    label: "Total alkalinity (as CaCO₃)",
    unit: "mg/L",
    limits: { is: { max: 200, relaxed: 600 } },
  },
  {
    id: "calcium",
    label: "Calcium",
    unit: "mg/L",
    limits: { is: { max: 75, relaxed: 200 } },
  },
  {
    id: "magnesium",
    label: "Magnesium",
    unit: "mg/L",
    limits: { is: { max: 30, relaxed: 100 } },
  },
  {
    id: "sodium",
    label: "Sodium",
    unit: "mg/L",
    limits: { eu: { max: 200, note: INDICATOR } },
  },
  {
    id: "chloride",
    label: "Chloride",
    unit: "mg/L",
    limits: {
      is: { max: 250, relaxed: 1000 },
      epa: { max: 250, note: SECONDARY },
      eu: { max: 250, note: INDICATOR },
    },
  },
  {
    id: "sulfate",
    label: "Sulphate",
    unit: "mg/L",
    limits: {
      is: {
        max: 200,
        relaxed: 400,
        note: "India allows up to 400 mg/L only if magnesium is 30 mg/L or less.",
      },
      epa: { max: 250, note: SECONDARY },
      eu: { max: 250, note: INDICATOR },
    },
  },
  {
    id: "nitrate",
    label: "Nitrate (as NO₃)",
    unit: "mg/L",
    forms: [
      { value: "ion", label: "as NO₃", size: 1 },
      { value: "nitrogen", label: "as N", size: NITRATE },
    ],
    limits: {
      is: { max: 45 },
      who: { max: 50 },
      epa: {
        max: 10 * NITRATE,
        note: "The US limit is 10 mg/L as nitrogen, which is 44.3 mg/L as nitrate.",
      },
      eu: { max: 50 },
    },
  },
  {
    id: "nitrite",
    label: "Nitrite (as NO₂)",
    unit: "mg/L",
    forms: [
      { value: "ion", label: "as NO₂", size: 1 },
      { value: "nitrogen", label: "as N", size: NITRITE },
    ],
    limits: {
      who: { max: 3 },
      epa: {
        max: NITRITE,
        note: "The US limit is 1 mg/L as nitrogen, which is 3.28 mg/L as nitrite.",
      },
      eu: { max: 0.5 },
    },
  },
  {
    id: "ammonia",
    label: "Ammonia (as N)",
    unit: "mg/L",
    forms: [
      { value: "nitrogen", label: "as N", size: 1 },
      { value: "ion", label: "as NH₄", size: 1 / AMMONIUM },
    ],
    limits: {
      is: { max: 0.5 },
      eu: {
        max: 0.5 / AMMONIUM,
        note: `${INDICATOR} It is 0.50 mg/L as ammonium, which is 0.39 mg/L as nitrogen.`,
      },
    },
  },
  {
    id: "fluoride",
    label: "Fluoride",
    unit: "mg/L",
    limits: {
      is: { max: 1, relaxed: 1.5 },
      who: { max: 1.5 },
      epa: {
        max: 4,
        note: "The US also has a secondary standard of 2.0 mg/L for fluoride, against stained teeth.",
      },
      eu: { max: 1.5 },
    },
  },
  {
    id: "iron",
    label: "Iron",
    unit: "mg/L",
    limits: {
      is: {
        max: 1,
        note: "Amendment 1 raised India's iron limit from 0.3 to 1.0 mg/L. A remark in the 2012 text still caps iron and manganese together at 0.3 mg/L, so ask your authority which one it applies.",
      },
      epa: { max: 0.3, note: SECONDARY },
      eu: { max: 0.2, note: INDICATOR },
    },
  },
  {
    id: "manganese",
    label: "Manganese",
    unit: "mg/L",
    limits: {
      is: { max: 0.1, relaxed: 0.3 },
      who: { max: 0.08, note: PROVISIONAL },
      epa: { max: 0.05, note: SECONDARY },
      eu: { max: 0.05, note: INDICATOR },
    },
  },
  {
    id: "arsenic",
    label: "Arsenic",
    unit: "mg/L",
    limits: {
      is: { max: 0.01 },
      who: { max: 0.01, note: PROVISIONAL },
      epa: { max: 0.01 },
      eu: { max: 0.01 },
    },
  },
  {
    id: "lead",
    label: "Lead",
    unit: "mg/L",
    limits: {
      is: { max: 0.01 },
      who: { max: 0.01, note: PROVISIONAL },
      epa: {
        max: 0.015,
        note: "The US figure for lead is an action level for tap samples. It falls to 0.010 mg/L on 1 November 2027.",
      },
      eu: {
        max: 0.01,
        note: "The EU limit for lead falls to 0.005 mg/L on 12 January 2036.",
      },
    },
  },
  {
    id: "cadmium",
    label: "Cadmium",
    unit: "mg/L",
    limits: {
      is: { max: 0.003 },
      who: { max: 0.003 },
      epa: { max: 0.005 },
      eu: { max: 0.005 },
    },
  },
  {
    id: "chromium",
    label: "Chromium, total",
    unit: "mg/L",
    limits: {
      is: { max: 0.05 },
      who: { max: 0.05 },
      epa: { max: 0.1 },
      eu: {
        max: 0.05,
        note: "The EU limit for chromium falls to 0.025 mg/L on 12 January 2036.",
      },
    },
  },
  {
    id: "mercury",
    label: "Mercury",
    unit: "mg/L",
    limits: {
      is: { max: 0.001 },
      who: { max: 0.006 },
      epa: { max: 0.002 },
      eu: { max: 0.001 },
    },
  },
  {
    id: "nickel",
    label: "Nickel",
    unit: "mg/L",
    limits: { is: { max: 0.02 }, who: { max: 0.07 }, eu: { max: 0.02 } },
  },
  {
    id: "copper",
    label: "Copper",
    unit: "mg/L",
    limits: {
      is: { max: 0.05, relaxed: 1.5 },
      who: { max: 2 },
      epa: {
        max: 1.3,
        note: "The US figure for copper is an action level for tap samples. For taste it advises 1.0 mg/L.",
      },
      eu: { max: 2 },
    },
  },
  {
    id: "zinc",
    label: "Zinc",
    unit: "mg/L",
    limits: {
      is: { max: 5, relaxed: 15 },
      epa: { max: 5, note: SECONDARY },
    },
  },
  {
    id: "aluminium",
    label: "Aluminium",
    unit: "mg/L",
    limits: {
      is: { max: 0.03, relaxed: 0.2 },
      epa: {
        max: 0.2,
        note: `${SECONDARY} For aluminium it is a range of 0.05 to 0.2 mg/L.`,
      },
      eu: { max: 0.2, note: INDICATOR },
    },
  },
  {
    id: "selenium",
    label: "Selenium",
    unit: "mg/L",
    limits: {
      is: { max: 0.01 },
      who: { max: 0.04, note: PROVISIONAL },
      epa: { max: 0.05 },
      eu: { max: 0.02 },
    },
  },
  {
    id: "uranium",
    label: "Uranium",
    unit: "mg/L",
    limits: {
      is: { max: 0.03 },
      who: { max: 0.03, note: PROVISIONAL },
      epa: { max: 0.03 },
      eu: { max: 0.03 },
    },
  },
  {
    id: "boron",
    label: "Boron",
    unit: "mg/L",
    limits: {
      is: { max: 0.5, relaxed: 2.4 },
      who: { max: 2.4 },
      eu: { max: 1.5 },
    },
  },
  {
    id: "barium",
    label: "Barium",
    unit: "mg/L",
    limits: { is: { max: 0.7 }, who: { max: 1.3 }, epa: { max: 2 } },
  },
  {
    id: "antimony",
    label: "Antimony",
    unit: "mg/L",
    limits: { who: { max: 0.02 }, epa: { max: 0.006 }, eu: { max: 0.01 } },
  },
  {
    id: "molybdenum",
    label: "Molybdenum",
    unit: "mg/L",
    limits: { is: { max: 0.07 } },
  },
  {
    id: "silver",
    label: "Silver",
    unit: "mg/L",
    limits: { is: { max: 0.1 }, epa: { max: 0.1, note: SECONDARY } },
  },
  {
    id: "cyanide",
    label: "Cyanide",
    unit: "mg/L",
    limits: {
      is: { max: 0.05 },
      epa: { max: 0.2, note: "The US limit counts free cyanide." },
      eu: { max: 0.05 },
    },
  },
  {
    id: "sulfide",
    label: "Sulphide (as H₂S)",
    unit: "mg/L",
    limits: { is: { max: 0.05 } },
  },
  {
    id: "phenols",
    label: "Phenolic compounds",
    unit: "mg/L",
    limits: { is: { max: 0.001, relaxed: 0.002 } },
  },
  {
    id: "oil",
    label: "Mineral oil",
    unit: "mg/L",
    limits: { is: { max: 1 } },
  },
  {
    id: "detergents",
    label: "Anionic detergents (MBAS)",
    unit: "mg/L",
    limits: {
      is: { max: 0.2, relaxed: 1 },
      epa: { max: 0.5, note: SECONDARY },
    },
  },
  {
    id: "chlorine",
    label: "Free residual chlorine",
    unit: "mg/L",
    limits: {
      is: {
        min: 0.2,
        max: 1,
        note: "India's chlorine limits apply to chlorinated water at the consumer's end. Against viruses it asks for at least 0.5 mg/L.",
      },
      who: {
        max: 5,
        note: "WHO also asks for at least 0.2 mg/L of free chlorine at the point of delivery.",
      },
      epa: { max: 4 },
    },
  },
  {
    id: "chloramines",
    label: "Chloramines (as Cl₂)",
    unit: "mg/L",
    limits: {
      is: { max: 4 },
      who: { max: 3, note: "WHO's figure is for monochloramine." },
      epa: { max: 4 },
    },
  },
  {
    id: "bromate",
    label: "Bromate",
    unit: "mg/L",
    limits: {
      who: { max: 0.01, note: PROVISIONAL },
      epa: { max: 0.01 },
      eu: { max: 0.01 },
    },
  },
  {
    id: "thm",
    label: "Trihalomethanes, total",
    unit: "mg/L",
    limits: { epa: { max: 0.08 }, eu: { max: 0.1 } },
  },
  {
    id: "chloroform",
    label: "Chloroform",
    unit: "mg/L",
    limits: { is: { max: 0.2 }, who: { max: 0.3 } },
  },
  {
    id: "bromodichloromethane",
    label: "Bromodichloromethane",
    unit: "mg/L",
    limits: { is: { max: 0.06 }, who: { max: 0.06 } },
  },
  {
    id: "dibromochloromethane",
    label: "Dibromochloromethane",
    unit: "mg/L",
    limits: { is: { max: 0.1 }, who: { max: 0.1 } },
  },
  {
    id: "bromoform",
    label: "Bromoform",
    unit: "mg/L",
    limits: { is: { max: 0.1 }, who: { max: 0.1 } },
  },
  {
    id: "coliforms",
    label: "Total coliform bacteria",
    unit: "in 100 mL",
    limits: { is: { max: 0 }, eu: { max: 0, note: INDICATOR } },
  },
  {
    id: "ecoli",
    label: "E. coli",
    unit: "in 100 mL",
    limits: { is: { max: 0 }, who: { max: 0 }, eu: { max: 0 } },
  },
];

/** Finds a parameter by its id. */
export const parameterOf = (id: string): Parameter =>
  PARAMETERS.find((one) => one.id === id) ?? PARAMETERS[0];
