/** A sentence meant for the visitor, as opposed to an error of the program. */
export class Problem extends Error {}

export const WRONG_PASSWORD =
  "The password is wrong. Check capital letters and spaces.";
export const DOUBTFUL_PASSWORD =
  "The password is wrong. Check capital letters and spaces. If you are sure that it is right, the file is damaged.";
export const DAMAGED_ENTRY =
  "A file in this archive is damaged, so it can't be unpacked. Get a fresh copy.";
export const NEEDS_PASSWORD = "This archive is locked. Enter its password.";

/** What the libraries and browsers say, and what it means for the visitor. */
const MEANINGS: readonly (readonly [RegExp, string])[] = [
  [
    /password contains unsupported/i,
    "This file is locked with a method that can't be opened here.",
  ],
  [/invalid password|file contains encrypted entry/i, WRONG_PASSWORD],
  [
    /authentication code/i,
    "The locked data was changed or damaged, so it can't be opened. Get a fresh copy.",
  ],
  [
    /encryption method not supported|unsupported encryption/i,
    "This file is locked with a method that can't be opened here.",
  ],
  [
    /compression method not supported/i,
    "This file is packed with a rare method that can't be opened here.",
  ],
  [
    /split zip/i,
    "This is one part of an archive in several parts. Open all parts together in the Archive Extractor.",
  ],
  [
    /cannot open the file as|is not archive|unexpected end of archive/i,
    "This isn't an archive that can be opened here, or it is damaged. The download may have been cut off, so try to get it again.",
  ],
  [
    /unsupported method/i,
    "This file is packed with a rare method that can't be opened here.",
  ],
  [
    /engine missing|dynamically imported module|importing a module script/i,
    "The archive engine couldn't be loaded. Check your connection and try again.",
  ],
  [
    /end of central directory|central directory|format is not recognized/i,
    "This isn't a complete ZIP file. The download may have been cut off, or it is another kind of file with the ending .zip.",
  ],
  [
    /data error|unexpected end|local file header|overlapping|invalid signature|crc|checksum|compressed data|uncompressed size|invalid (block|distance|literal|stored)/i,
    DAMAGED_ENTRY,
  ],
  [
    /quota/i,
    "There isn't enough free space on this device for the result. Free some space and try again.",
  ],
  [
    /allocat|out of memory/i,
    "This device ran out of memory. Close other tabs, or work with fewer files at a time.",
  ],
  [
    /could not be read|not be found|notreadable|permission/i,
    "A file couldn't be read. It may have been moved, changed or only be stored in the cloud. Choose it again.",
  ],
];

/** Turns whatever went wrong into a sentence for the visitor. */
export const explainProblem = (problem: unknown): string => {
  if (problem instanceof Problem) return problem.message;
  const text =
    problem instanceof Error
      ? `${problem.name} ${problem.message}`
      : String(problem);
  if (problem instanceof RangeError)
    return "This device ran out of memory. Close other tabs, or work with fewer files at a time.";
  return (
    MEANINGS.find(([pattern]) => pattern.test(text))?.[1] ??
    "This couldn't be finished. The file may be damaged, or use something unusual."
  );
};
