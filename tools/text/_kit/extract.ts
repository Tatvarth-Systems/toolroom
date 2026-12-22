/** Shared steps for tools that pull items such as emails, links or numbers out of text. */

/** One item found in the text, with the key that decides when two finds are the same. */
export type Found = { value: string; key: string };

/** An item in the result, with how many times it was found. */
export type Tallied<T extends { key: string } = Found> = T & { count: number };

/** Keeps every find, or merges finds with the same key and counts them, keeping the first spelling and position. */
export const tally = <T extends { key: string }>(
  found: readonly T[],
  unique: boolean,
): Tallied<T>[] => {
  if (!unique) return found.map((item) => ({ ...item, count: 1 }));
  const byKey = new Map<string, Tallied<T>>();
  for (const item of found) {
    const seen = byKey.get(item.key);
    if (seen) seen.count++;
    else byKey.set(item.key, { ...item, count: 1 });
  }
  return [...byKey.values()];
};

/** Reads a comma-separated list of search terms, ignoring case and empty entries. */
export const parseTerms = (text: string): string[] =>
  text
    .split(/[,;\n]/)
    .map((term) => term.trim().toLocaleLowerCase())
    .filter(Boolean);

/** Keeps items containing any of the `include` terms (if there are any) and none of the `exclude` terms. */
export const filterByTerms = <T>(
  items: readonly T[],
  text: (item: T) => string,
  include: string,
  exclude: string,
): T[] => {
  const wanted = parseTerms(include);
  const unwanted = parseTerms(exclude);
  if (!wanted.length && !unwanted.length) return [...items];
  return items.filter((item) => {
    const value = text(item).toLocaleLowerCase();
    return (
      (!wanted.length || wanted.some((term) => value.includes(term))) &&
      !unwanted.some((term) => value.includes(term))
    );
  });
};

export type OutputSeparator = "lines" | "commas" | "semicolons";

export const OUTPUT_SEPARATORS = [
  { value: "lines", label: "One per line" },
  { value: "commas", label: "Commas" },
  { value: "semicolons", label: "Semicolons (Outlook)" },
] as const satisfies readonly { value: OutputSeparator; label: string }[];

const JOINERS: Record<OutputSeparator, string> = {
  lines: "\n",
  commas: ", ",
  semicolons: "; ",
};

/** Joins result items with the chosen separator. */
export const joinItems = (
  items: readonly string[],
  separator: OutputSeparator,
): string => items.join(JOINERS[separator]);
