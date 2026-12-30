export type Component = {
  parts: number;
  /** Epoxy equivalent weight; left out for fillers, pigments and solvents, which don't react. */
  eew?: number;
};

/** Works out the epoxy equivalent weight of a mix, by which all of its weight counts. */
export const mixEew = (
  components: readonly Component[],
): { total: number; equivalents: number; eew?: number } => {
  const total = components.reduce((sum, { parts }) => sum + parts, 0);
  const equivalents = components.reduce(
    (sum, { parts, eew }) => sum + (eew ? parts / eew : 0),
    0,
  );
  return {
    total,
    equivalents,
    eew: equivalents ? total / equivalents : undefined,
  };
};

/** Works out the amine hydrogen equivalent weight from the molar mass and the N–H hydrogens. */
export const amineEquivalent = (mass: number, hydrogens: number): number =>
  mass / hydrogens;

/** Works out the parts of hardener for 100 parts of resin or of the filled mix. */
export const partsPerHundred = (
  ahew: number,
  eew: number,
  /** Share of the exact amount, in percent. */
  share = 100,
): number => (ahew * share) / eew;

/** Splits a batch into resin and hardener. */
export const splitBatch = (
  grams: number,
  parts: number,
): { resin: number; hardener: number } => {
  const resin = (grams * 100) / (100 + parts);
  return { resin, hardener: grams - resin };
};

/** Turns parts by weight into parts by volume, for 100 parts of resin. */
export const partsByVolume = (
  parts: number,
  resinDensity: number,
  hardenerDensity: number,
): number => (parts * resinDensity) / hardenerDensity;

/** Common hardeners that are one pure substance, with their N–H hydrogens. */
export const AMINES = [
  {
    label: "DETA",
    name: "Diethylenetriamine",
    formula: "C4H13N3",
    hydrogens: 5,
  },
  {
    label: "TETA",
    name: "Triethylenetetramine",
    formula: "C6H18N4",
    hydrogens: 6,
  },
  {
    label: "IPDA",
    name: "Isophorone diamine",
    formula: "C10H22N2",
    hydrogens: 4,
  },
  {
    label: "MXDA",
    name: "m-Xylylenediamine",
    formula: "C8H12N2",
    hydrogens: 4,
  },
] as const;
