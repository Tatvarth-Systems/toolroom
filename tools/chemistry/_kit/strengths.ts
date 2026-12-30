/**
 * Usual strength and density of acids and bases as they come in the bottle.
 * The strengths are the ones usually printed on labels. Densities, read on 2026-12-30: OpenStax Chemistry, appendix F, and the table of George Mason
 * University (hydrochloric, nitric and acetic acid). Potassium hydroxide: Fresno State.
 * Bottles differ, so every tool lets people type the figures from their own label.
 */
export type Bottle = {
  value: string;
  label: string;
  formula: string;
  /** Percent by weight. */
  percent: number;
  /** g/mL near room temperature. */
  density: number;
  /** Acid or base equivalents in one mole. */
  equivalents: number;
  kind: "acid" | "base";
};

export const BOTTLES: readonly Bottle[] = [
  {
    value: "hcl",
    label: "Hydrochloric acid, HCl",
    formula: "HCl",
    percent: 37,
    density: 1.18,
    equivalents: 1,
    kind: "acid",
  },
  {
    value: "h2so4",
    label: "Sulfuric acid, H₂SO₄",
    formula: "H2SO4",
    percent: 98,
    density: 1.84,
    equivalents: 2,
    kind: "acid",
  },
  {
    value: "hno3",
    label: "Nitric acid, HNO₃",
    formula: "HNO3",
    percent: 70,
    density: 1.41,
    equivalents: 1,
    kind: "acid",
  },
  {
    value: "h3po4",
    label: "Phosphoric acid, H₃PO₄",
    formula: "H3PO4",
    percent: 85,
    density: 1.7,
    equivalents: 3,
    kind: "acid",
  },
  {
    value: "acetic",
    label: "Acetic acid, glacial",
    formula: "CH3COOH",
    percent: 99.7,
    density: 1.05,
    equivalents: 1,
    kind: "acid",
  },
  {
    value: "hclo4",
    label: "Perchloric acid, HClO₄",
    formula: "HClO4",
    percent: 70,
    density: 1.67,
    equivalents: 1,
    kind: "acid",
  },
  {
    value: "nh3",
    label: "Ammonia solution, NH₃",
    formula: "NH3",
    percent: 28,
    density: 0.9,
    equivalents: 1,
    kind: "base",
  },
  {
    value: "naoh",
    label: "Caustic soda lye, NaOH",
    formula: "NaOH",
    percent: 50,
    density: 1.53,
    equivalents: 1,
    kind: "base",
  },
  {
    value: "koh",
    label: "Caustic potash lye, KOH",
    formula: "KOH",
    percent: 45,
    density: 1.45,
    equivalents: 1,
    kind: "base",
  },
];

/** Works out mol/L from percent by weight, density in g/mL and molar mass. */
export const bottleMolarity = (
  percent: number,
  density: number,
  mass: number,
): number => (percent * density * 10) / mass;
