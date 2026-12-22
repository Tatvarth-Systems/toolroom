import {
  lineKey,
  naturalCollator,
  splitLines,
  type LineMatch,
} from "../_kit/lines";

/** How items in each list are separated. */
export type ItemSeparator = "lines" | "commas" | "any";

export type CompareOptions = LineMatch & {
  separator: ItemSeparator;
  /** Sort each result A to Z instead of keeping the order the items were found in. */
  sort: boolean;
};

export const DEFAULT_COMPARE_OPTIONS: CompareOptions = {
  separator: "lines",
  ignoreCase: false,
  trim: true,
  sort: false,
};

export type ListComparison = {
  onlyA: string[];
  onlyB: string[];
  both: string[];
  /** Every item from either list, each once. */
  all: string[];
  /** Distinct items in each list. */
  sizeA: number;
  sizeB: number;
  /** Items left out of a list's count because they repeated within that list. */
  repeatsA: number;
  repeatsB: number;
};

const SEPARATORS: Record<ItemSeparator, RegExp> = {
  lines: /\r\n|\r|\n/,
  commas: /\r\n|\r|\n|,/,
  any: /\r\n|\r|\n|[,;\t]/,
};

/** Splits a list into items, leaving out empty ones. */
export const splitItems = (text: string, separator: ItemSeparator): string[] =>
  (separator === "lines"
    ? splitLines(text)
    : text.split(SEPARATORS[separator])
  ).filter((item) => item.trim());

/** Collects each distinct item of a list once, by its comparison key, keeping the first spelling. */
const distinct = (items: readonly string[], options: CompareOptions) => {
  const byKey = new Map<string, string>();
  for (const item of items) {
    const key = lineKey(item, options);
    if (!byKey.has(key)) byKey.set(key, options.trim ? item.trim() : item);
  }
  return byKey;
};

/** Compares two lists: items only in the first, only in the second, in both, and in either. */
export const compareLists = (
  textA: string,
  textB: string,
  options: CompareOptions,
): ListComparison => {
  const itemsA = splitItems(textA, options.separator);
  const itemsB = splitItems(textB, options.separator);
  const a = distinct(itemsA, options);
  const b = distinct(itemsB, options);

  const onlyA: string[] = [];
  const both: string[] = [];
  for (const [key, item] of a) (b.has(key) ? both : onlyA).push(item);
  const onlyB = [...b].filter(([key]) => !a.has(key)).map(([, item]) => item);
  const all = [...a.values(), ...onlyB];

  /** Sorts a result A to Z when asked. */
  const order = (items: string[]) =>
    options.sort ? items.sort(naturalCollator.compare) : items;

  return {
    onlyA: order(onlyA),
    onlyB: order(onlyB),
    both: order(both),
    all: order(all),
    sizeA: a.size,
    sizeB: b.size,
    repeatsA: itemsA.length - a.size,
    repeatsB: itemsB.length - b.size,
  };
};
