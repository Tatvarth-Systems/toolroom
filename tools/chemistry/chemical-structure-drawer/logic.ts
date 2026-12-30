import { CanvasEditor, Molecule } from "openchemlib";

import { findSlip } from "../_kit/smiles";
import {
  drawStructure,
  readStructure,
  type Picture,
  type StructureFacts,
} from "../_kit/structures";

export type Drawn = {
  smiles: string;
  molfile: string;
  facts: StructureFacts;
  picture: Picture;
};

/** Works out everything the page shows about a molecule; nothing for an empty canvas. */
export const describeMolecule = (molecule: Molecule): Drawn | undefined => {
  if (!molecule.getAllAtoms()) return undefined;
  // The editor goes on changing its own molecule, so all work is done on a copy.
  const copy = molecule.getCompactCopy();
  return {
    smiles: copy.toIsomericSmiles(),
    molfile: copy.toMolfile(),
    facts: readStructure(copy),
    picture: drawStructure(copy, true, "Structure"),
  };
};

/** Reads a SMILES or the text of a MOL file; undefined if it is neither. */
export const readMolecule = (text: string): Molecule | undefined => {
  const isMolfile = /M {2}END/.test(text);
  if (!isMolfile && findSlip(text.trim())) return undefined;
  try {
    const molecule = isMolfile
      ? Molecule.fromMolfile(text)
      : Molecule.fromSmiles(text.trim());
    return molecule.getAllAtoms() ? molecule : undefined;
  } catch {
    return undefined;
  }
};

export type Editor = {
  open: (molecule: Molecule) => void;
  clear: () => void;
  close: () => void;
};

/** Starts the editor in an element and reports every change. */
export const startEditor = (
  element: HTMLElement,
  start: string,
  onChange: (drawn: Drawn | undefined) => void,
): Editor => {
  const editor = new CanvasEditor(element);
  /** Reports what is on the canvas. */
  const report = () => onChange(describeMolecule(editor.getMolecule()));
  /** Puts a molecule on the canvas. */
  const open = (molecule: Molecule) => {
    editor.setMolecule(molecule);
    report();
  };
  editor.setOnChangeListener(({ type }) => {
    if (type === "molecule") report();
  });
  const first = readMolecule(start);
  if (first) open(first);
  return {
    open,
    clear: () => {
      editor.clearAll();
      report();
    },
    close: () => editor.destroy(),
  };
};
