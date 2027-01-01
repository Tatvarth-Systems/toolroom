import { splitItems, type ItemSeparator } from "../_kit/items";
import { lineKey, naturalCollator } from "../_kit/lines";

export type Quote = "none" | "single" | "double" | "backtick";
export type Brackets = "none" | "round" | "square" | "curly";

/** How the converted list is written. */
export type ListFormat = {
  /** Put between items; may hold line breaks and tabs. */
  separator: string;
  quote: Quote;
  brackets: Brackets;
  /** Leave numbers without quotes, as SQL and JSON expect for numeric values. */
  bareNumbers: boolean;
};

export type ListOptions = ListFormat & {
  input: ItemSeparator;
  trim: boolean;
  unique: boolean;
  sort: boolean;
};

export type ListPreset = { id: string; label: string; format: ListFormat };

export const LIST_PRESETS = [
  {
    id: "comma",
    label: "Comma-separated",
    format: {
      separator: ", ",
      quote: "none",
      brackets: "none",
      bareNumbers: false,
    },
  },
  {
    id: "lines",
    label: "One item per line",
    format: {
      separator: "\n",
      quote: "none",
      brackets: "none",
      bareNumbers: false,
    },
  },
  {
    id: "sql",
    label: "SQL IN list ('a', 'b')",
    format: {
      separator: ", ",
      quote: "single",
      brackets: "round",
      bareNumbers: true,
    },
  },
  {
    id: "json",
    label: 'JSON array ["a", "b"]',
    format: {
      separator: ", ",
      quote: "double",
      brackets: "square",
      bareNumbers: true,
    },
  },
  {
    id: "semicolons",
    label: "Semicolons (email recipients)",
    format: {
      separator: "; ",
      quote: "none",
      brackets: "none",
      bareNumbers: false,
    },
  },
  {
    id: "tabs",
    label: "Tabs (one spreadsheet row)",
    format: {
      separator: "\t",
      quote: "none",
      brackets: "none",
      bareNumbers: false,
    },
  },
  {
    id: "pipes",
    label: "Pipes (a | b)",
    format: {
      separator: " | ",
      quote: "none",
      brackets: "none",
      bareNumbers: false,
    },
  },
] as const satisfies readonly ListPreset[];

export type ListPresetId = (typeof LIST_PRESETS)[number]["id"];

export const DEFAULT_LIST_OPTIONS: ListOptions = {
  ...LIST_PRESETS[0].format,
  input: "auto",
  trim: true,
  unique: false,
  sort: false,
};

const BRACKETS: Record<Brackets, readonly [string, string]> = {
  none: ["", ""],
  round: ["(", ")"],
  square: ["[", "]"],
  curly: ["{", "}"],
};

/** A plain number such as 42, -7 or 3.5, which can go without quotes; codes with leading zeros such as 007 can't. */
const PLAIN_NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

/** Puts an item in quotes, escaping quotes inside it the way SQL (single) or JSON (double) expects. */
export const quoteItem = (
  item: string,
  quote: Quote,
  bareNumbers: boolean,
): string => {
  // JavaScript rounds numbers of more than 15 digits when it reads JSON, so long IDs keep their quotes.
  const bare =
    bareNumbers &&
    PLAIN_NUMBER.test(item) &&
    (quote !== "double" || item.replace(/\D/g, "").length <= 15);
  if (quote === "none" || bare) return item;
  if (quote === "single") return `'${item.replaceAll("'", "''")}'`;
  if (quote === "double") return JSON.stringify(item);
  return `\`${item.replaceAll("`", "``")}\``;
};

/** Returns the preset whose format matches, if any. */
export const presetFor = (format: ListFormat): ListPresetId | undefined =>
  LIST_PRESETS.find(
    ({ format: preset }) =>
      preset.separator === format.separator &&
      preset.quote === format.quote &&
      preset.brackets === format.brackets &&
      preset.bareNumbers === format.bareNumbers,
  )?.id;

/** Reads a list in any common layout and writes it in another: a column, a comma list, SQL, JSON and more. */
export const convertList = (
  text: string,
  options: ListOptions,
): { text: string; count: number; duplicatesRemoved: number } => {
  let items = splitItems(text, options.input);
  if (options.trim) items = items.map((item) => item.trim());
  const found = items.length;
  if (options.unique) {
    const seen = new Set<string>();
    items = items.filter((item) => {
      const key = lineKey(item, { ignoreCase: false, trim: true });
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  if (options.sort) items.sort(naturalCollator.compare);
  if (!items.length) return { text: "", count: 0, duplicatesRemoved: 0 };
  const [open, close] = BRACKETS[options.brackets];
  const body = items
    .map((item) => quoteItem(item, options.quote, options.bareNumbers))
    .join(options.separator);
  return {
    text: open + body + close,
    count: items.length,
    duplicatesRemoved: found - items.length,
  };
};
