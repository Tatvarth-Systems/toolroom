/** Sixteen bytes of both files from the same place, with at least one difference. */
export type DifferentRow = { offset: number; left: number[]; right: number[] };

export type FileComparison = {
  same: boolean;
  /** Place of the first byte that differs, within the length both files have. */
  first?: number;
  /** How many bytes differ within that length. */
  different: number;
  common: number;
  rows: DifferentRow[];
  /** Whether both files are text. */
  text: boolean;
  /** What differs in two texts that look the same. */
  hidden?: string[];
};

/** Writes a byte as two hexadecimal digits. */
export const hex = (byte: number | undefined): string =>
  byte === undefined ? "  " : byte.toString(16).toUpperCase().padStart(2, "0");

/** Writes a byte as the letter it stands for, or a dot. */
export const letter = (byte: number): string =>
  byte > 32 && byte < 127 ? String.fromCharCode(byte) : "·";

/** Finds a tool that compares the meaning of two files instead of their bytes. */
export const betterTool = (
  left: string,
  right: string,
  text: boolean,
): { name: string; slug: string } | undefined => {
  /** Whether both names have one of these endings. */
  const both = (endings: RegExp) => endings.test(left) && endings.test(right);
  if (both(/\.pdf$/i)) return { name: "Compare PDF", slug: "compare-pdf" };
  if (both(/\.(csv|tsv)$/i))
    return { name: "CSV Compare", slug: "csv-compare" };
  if (both(/\.json$/i)) return { name: "JSON Diff", slug: "json-diff" };
  return text ? { name: "Diff Checker", slug: "diff-checker" } : undefined;
};
