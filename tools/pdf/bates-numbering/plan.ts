import { stem } from "../_kit/file-name";
import type { Size } from "../_kit/paper";
import type { Look, Mark } from "../_marks/marks";
import { placeInSpot, type Spot } from "../_marks/slots";

export type BatesSettings = {
  prefix: string;
  suffix: string;
  digits: number;
  start: number;
  spot: Spot;
  /** A second line for another corner, such as "CONFIDENTIAL". */
  note: string;
  noteSpot: Spot;
  look: Look;
  margin: { edge: number; side: number };
};

/** How the new files are called. */
export type Naming = "range" | "both" | "same";

/** Writes one Bates number, e.g. "ACME000123". */
export const writeBates = (
  number: number,
  {
    prefix,
    suffix,
    digits,
  }: Pick<BatesSettings, "prefix" | "suffix" | "digits">,
): string => `${prefix}${String(number).padStart(digits, "0")}${suffix}`;

/** A file with the first and last number it gets. */
export type Numbered = {
  name: string;
  pages: number;
  first: string;
  last: string;
  marks: Mark[][];
};

/** Counts through all pages of all files, one number for each page. */
export const planBates = (
  files: readonly { name: string; sizes: readonly Size[] }[],
  settings: BatesSettings,
): Numbered[] => {
  const { spot, note, noteSpot, look, margin } = settings;
  let next = settings.start;
  return files.map(({ name, sizes }) => {
    const first = next;
    next += sizes.length;
    return {
      name,
      pages: sizes.length,
      first: writeBates(first, settings),
      last: writeBates(next - 1, settings),
      marks: sizes.map((size, page) => [
        placeInSpot(
          writeBates(first + page, settings),
          spot,
          size,
          look,
          margin,
        ),
        ...(note.trim()
          ? [placeInSpot(note.trim(), noteSpot, size, look, margin)]
          : []),
      ]),
    };
  });
};

/** Names a numbered file. */
export const nameBates = (
  { name, first, last }: Pick<Numbered, "name" | "first" | "last">,
  naming: Naming,
): string => {
  if (naming === "same") return stem(name);
  const range = first === last ? first : `${first}-${last}`;
  return naming === "range" ? range : `${range} ${stem(name)}`;
};

/** Lists the files with their numbers, as rows for a spreadsheet. */
export const indexRows = (
  files: readonly (Numbered & { savedAs: string })[],
): string[][] => [
  ["Original file", "Saved as", "First number", "Last number", "Pages"],
  ...files.map(({ name, savedAs, first, last, pages }) => [
    name,
    savedAs,
    first,
    last,
    String(pages),
  ]),
];
