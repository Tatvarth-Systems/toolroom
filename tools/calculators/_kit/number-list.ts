import { parseAmount } from "@/lib/money";

export type NumberList = {
  values: number[];
  /** Entries that aren't numbers, as typed. */
  skipped: string[];
};

// A comma inside a number, as in 1,25,000, only groups digits when something else separates the
// numbers; 10,20,30 is three numbers.
/** Reads numbers separated by lines, spaces, semicolons or commas. */
export const parseNumberList = (text: string): NumberList => {
  const trimmed = text.trim();
  if (!trimmed) return { values: [], skipped: [] };
  const commasOnly = !/[\s;]/.test(trimmed);
  const entries = trimmed
    .split(commasOnly ? "," : /[\s;]+/)
    .flatMap((entry) => {
      const bare = entry.replace(/^,+|,+$/g, "");
      const grouped = /^\D*\d{1,3}(?:,\d{2,3})*,\d{3}(?:\.\d+)?%?$/.test(bare);
      return grouped ? [bare] : bare.split(",");
    })
    .filter(Boolean);

  const values: number[] = [];
  const skipped: string[] = [];
  for (const entry of entries) {
    const value = parseAmount(entry);
    if (value === undefined) skipped.push(entry);
    else values.push(value);
  }
  return { values, skipped };
};
