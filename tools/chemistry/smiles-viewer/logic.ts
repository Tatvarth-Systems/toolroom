import { Molecule } from "openchemlib";

import { findSlip } from "../_kit/smiles";
import {
  drawStructure,
  readStructure,
  type Picture,
  type StructureFacts,
} from "../_kit/structures";
import { MOST } from "./limits";

export type SmilesEntry = { smiles: string; name: string } & (
  | { error: string }
  | { facts: StructureFacts; picture: Picture; molfile: string; file: string }
);

/** Atoms that are still drawn clearly. */
const MOST_ATOMS = 250;

/** Turns the library's message into plain words. */
export const explain = (message: string): string => {
  const at = /position:\s*(\d+)/i.exec(message)?.[1];
  const place = at ? ` Look near character ${Number(at) + 1}.` : "";
  if (/ring closure/i.test(message))
    return `A ring is opened but not closed: each ring number must appear twice.${place}`;
  if (/bracket|parenthes/i.test(message) && !/outside/i.test(message))
    return `A bracket is missing or in the wrong place.${place}`;
  if (/unknown element|unknown atom/i.test(message))
    return `That isn’t an element.${place} Elements beyond the common ones go in square brackets, such as [Na+].`;
  return `This isn’t a SMILES that can be read.${place}`;
};

/** Makes a file name from a name. */
const fileName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "structure";

/** Reads one line: a SMILES and maybe a name. */
export const readSmiles = (line: string, isColored: boolean): SmilesEntry => {
  const [smiles, ...rest] = line.trim().split(/\s+/);
  const name = rest.join(" ");
  if (smiles.includes(">"))
    return {
      smiles,
      name,
      error: "This is a reaction. Enter each substance on its own line.",
    };
  const slip = findSlip(smiles);
  if (slip) return { smiles, name, error: slip };
  try {
    const molecule = Molecule.fromSmiles(smiles);
    if (!molecule.getAllAtoms()) throw new Error("No atoms");
    if (molecule.getAllAtoms() > MOST_ATOMS)
      return { smiles, name, error: `More than ${MOST_ATOMS} atoms.` };
    return {
      smiles,
      name,
      facts: readStructure(molecule),
      picture: drawStructure(molecule, isColored, name || smiles),
      molfile: molecule.toMolfile(),
      file: fileName(name),
    };
  } catch (error) {
    return { smiles, name, error: explain(String(error)) };
  }
};

/** Reads a list of SMILES, one on each line. */
export const readSmilesList = (
  text: string,
  isColored: boolean,
): { entries: SmilesEntry[]; skipped: number } => {
  const lines = text.split("\n").filter((line) => line.trim());
  return {
    entries: lines.slice(0, MOST).map((line) => readSmiles(line, isColored)),
    skipped: Math.max(0, lines.length - MOST),
  };
};
