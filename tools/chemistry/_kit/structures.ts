import type { Molecule } from "openchemlib";

import { escapeXml } from "@/tools/office/_kit/draw";

import { findElement } from "./atomic-weights";
import { molarMass, type AtomCounts } from "./formula";

/** What a drawn or typed structure is, worked out from its atoms. */
export type StructureFacts = {
  /** Formula in Hill order: carbon, hydrogen, then the alphabet. */
  formula: string;
  mass: number;
  charge: number;
  /** Atoms with more bonds than their element usually has, such as "C". */
  crowded: string[];
  /** Placeholders such as * or R, which have no mass. */
  hasPlaceholder: boolean;
  /** Atoms marked as one isotope; the mass uses the usual mixture. */
  hasIsotope: boolean;
};

/** Writes counts in Hill order. */
export const hillFormula = (counts: AtomCounts): string => {
  const symbols = Object.keys(counts).sort();
  const first = counts.C ? ["C", "H"].filter((symbol) => counts[symbol]) : [];
  return [...first, ...symbols.filter((symbol) => !first.includes(symbol))]
    .map((symbol) => `${symbol}${counts[symbol] === 1 ? "" : counts[symbol]}`)
    .join("");
};

/** Counts the atoms of a structure and looks for things that can't be right. */
export const readStructure = (molecule: Molecule): StructureFacts => {
  const counts: Record<string, number> = {};
  /** Adds atoms of one element. */
  const add = (symbol: string, count: number) => {
    if (count > 0) counts[symbol] = (counts[symbol] ?? 0) + count;
  };
  const crowded = new Set<string>();
  // A * in SMILES or a query atom from the editor turns the whole thing into a pattern.
  let [charge, hasPlaceholder, hasIsotope] = [0, molecule.isFragment(), false];
  for (let atom = 0; atom < molecule.getAllAtoms(); atom += 1) {
    const label = molecule.getAtomLabel(atom);
    const symbol = label === "D" || label === "T" ? "H" : label;
    if (findElement(symbol)) add(symbol, 1);
    else hasPlaceholder = true;
    add("H", molecule.getImplicitHydrogens(atom));
    charge += molecule.getAtomCharge(atom);
    if (molecule.getAtomMass(atom) > 0) hasIsotope = true;
    if (molecule.getOccupiedValence(atom) > molecule.getMaxValence(atom))
      crowded.add(symbol);
  }
  return {
    formula: hillFormula(counts),
    mass: molarMass(counts),
    charge,
    crowded: [...crowded],
    hasPlaceholder,
    hasIsotope,
  };
};

export type Picture = { svg: string; width: number; height: number };

/** Draws a structure as SVG on white, cut to its size, in color or in black. */
export const drawStructure = (
  molecule: Molecule,
  isColored: boolean,
  title = "",
): Picture => {
  const raw = molecule.toSVG(900, 700, "structure", {
    autoCrop: true,
    autoCropMargin: 14,
    suppressChiralText: true,
    suppressCIPParity: true,
    suppressESR: true,
    noStereoProblem: true,
    noImplicitAtomLabelColors: !isColored,
  });
  const box = /viewBox="([\d. -]+)"/.exec(raw)?.[1] ?? "0 0 900 700";
  const [x, y, width, height] = box.split(" ").map(Number);
  const svg = raw.replace(
    /(<svg[^>]*>)/,
    `$1${title && `<title>${escapeXml(title)}</title>`}<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#fff"/>`,
  );
  return { svg, width, height };
};
