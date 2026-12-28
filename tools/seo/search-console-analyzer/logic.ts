import type { Table } from "@/tools/data/_table/table";

export type Kind =
  "queries" | "pages" | "dates" | "countries" | "devices" | "other";

export type Entry = {
  key: string;
  clicks: number;
  impressions: number;
  /** Share between 0 and 1. */
  ctr: number;
  position: number;
  /** The earlier period, when the export compares two. */
  before?: { clicks: number; impressions: number; position: number };
};

export type Report = { kind: Kind; entries: Entry[] };

/** Reads a number from an export: 1,234 or 3.5% or, in some languages, 3,5 %. */
export const readFigure = (cell: string): number => {
  const text = cell.replace(/[\s\u00a0\u202f%]/g, "");
  if (!/\d/.test(text)) return 0;
  const isDecimalComma = /^-?\d+,\d{1,2}$/.test(text);
  const isDottedGroup = /^-?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(text);
  const value = Number(
    isDecimalComma || (isDottedGroup && text.includes(","))
      ? text.replaceAll(".", "").replace(",", ".")
      : text.replaceAll(",", ""),
  );
  return Number.isFinite(value) ? value : 0;
};

const FIGURES = [
  ["clicks", /click/i],
  ["impressions", /impression/i],
  ["ctr", /ctr/i],
  ["position", /position/i],
] as const;

type Figure = (typeof FIGURES)[number][0];

/** Finds the columns of each figure: by name, or by their order when the export is in another language. */
const findColumns = (
  headers: readonly string[],
): Record<Figure, number[]> | undefined => {
  const named = Object.fromEntries(
    FIGURES.map(([figure, pattern]) => [
      figure,
      headers.flatMap((header, index) =>
        index > 0 && pattern.test(header) ? [index] : [],
      ),
    ]),
  ) as Record<Figure, number[]>;
  if (named.clicks.length && named.impressions.length) return named;
  if (headers.length === 5)
    return { clicks: [1], impressions: [2], ctr: [3], position: [4] };
  if (headers.length === 9)
    return {
      clicks: [1, 2],
      impressions: [3, 4],
      ctr: [5, 6],
      position: [7, 8],
    };
  return undefined;
};

/** Works out what the rows of a table stand for. */
const kindOf = (table: Table, name: string): Kind => {
  const keys = table.rows.slice(0, 20).map((row) => row[0]);
  if (keys.length && keys.every((key) => /^https?:\/\//i.test(key)))
    return "pages";
  if (keys.length && keys.every((key) => /^\d{4}-\d{2}-\d{2}$/.test(key)))
    return "dates";
  const label = `${name} ${table.headers[0]}`;
  if (/countr/i.test(label)) return "countries";
  if (/device/i.test(label)) return "devices";
  if (/appearance|filter/i.test(label)) return "other";
  return "queries";
};

/** Reads one table of a Search Console export; undefined when it has no clicks and impressions. */
export const readReport = (table: Table, name = ""): Report | undefined => {
  const columns = findColumns(table.headers);
  if (!columns || !table.rows.length) return undefined;
  /** Reads a figure of a row, of the current period (0) or the one before (1). */
  const figure = (row: readonly string[], name: Figure, period: number) =>
    readFigure(row[columns[name][period]] ?? "");
  const isCompared = columns.clicks.length > 1;
  return {
    kind: kindOf(table, name),
    entries: table.rows
      .filter((row) => row[0]?.trim())
      .map((row) => {
        const clicks = figure(row, "clicks", 0);
        const impressions = figure(row, "impressions", 0);
        return {
          key: row[0].trim(),
          clicks,
          impressions,
          ctr: impressions ? clicks / impressions : 0,
          position: figure(row, "position", 0),
          ...(isCompared && {
            before: {
              clicks: figure(row, "clicks", 1),
              impressions: figure(row, "impressions", 1),
              position: figure(row, "position", 1),
            },
          }),
        };
      }),
  };
};

export type Totals = {
  count: number;
  clicks: number;
  impressions: number;
  ctr: number;
  /** Average position, weighted by impressions. */
  position: number;
};

/** Adds up rows. */
export const sumEntries = (entries: readonly Entry[]): Totals => {
  let clicks = 0;
  let impressions = 0;
  let weighted = 0;
  for (const entry of entries) {
    clicks += entry.clicks;
    impressions += entry.impressions;
    weighted += entry.position * entry.impressions;
  }
  return {
    count: entries.length,
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : 0,
    position: impressions ? weighted / impressions : 0,
  };
};

/** Rows that stand just below the places most people look at: position 4 to 20, most seen first. */
export const findNearTop = (
  entries: readonly Entry[],
  leastSeen: number,
): Entry[] =>
  entries
    .filter(
      ({ position, impressions }) =>
        position > 3.5 && position <= 20 && impressions >= leastSeen,
    )
    .sort((a, b) => b.impressions - a.impressions);

export type LowEntry = Entry & {
  /** Click rate that rows of this site get at a similar position. */
  usual: number;
  /** Clicks it would have had at that rate, less those it had. */
  missed: number;
};

const FEWEST_PEERS = 5;

/** Finds rows on the first page that get far fewer clicks than the site's other rows at a similar position. */
export const findLowRates = (
  entries: readonly Entry[],
  leastSeen: number,
): LowEntry[] => {
  const seen = entries.filter(
    ({ impressions, position }) =>
      impressions >= leastSeen && position > 0 && position < 10.5,
  );
  return seen
    .flatMap((entry) => {
      const peers = seen.filter(
        (other) =>
          other !== entry && Math.abs(other.position - entry.position) <= 1,
      );
      if (peers.length < FEWEST_PEERS) return [];
      // The middle rate, because one brand search with 60% would lift an average.
      const rates = peers.map(({ ctr }) => ctr).sort((a, b) => a - b);
      const middle = rates.length / 2;
      const usual =
        rates.length % 2
          ? rates[Math.floor(middle)]
          : (rates[middle - 1] + rates[middle]) / 2;
      const missed = entry.impressions * usual - entry.clicks;
      return entry.ctr < usual / 2 && missed >= 1
        ? [{ ...entry, usual, missed: Math.round(missed) }]
        : [];
    })
    .sort((a, b) => b.missed - a.missed);
};

/** Words that open a question, in English and in Hindi written both ways. */
const QUESTION =
  /^(?:how|what|why|when|where|which|who|whose|can|is|are|do|does|should|will|kaise|kya|kyon|kyu|kab|kaha|kahan|kaun|kitna|kitne|कैसे|क्या|क्यों|कब|कहाँ|कहां|कौन|कितना|कितने)(?=\s|$)|\s(?:kaise|kya hai|kya hota|कैसे|क्या है|क्या होता)(?=\s|$)|\?$/iu;

/** Searches that ask something, most seen first. */
export const findQuestions = (entries: readonly Entry[]): Entry[] =>
  entries
    .filter(({ key }) => QUESTION.test(key))
    .sort((a, b) => b.impressions - a.impressions);

/** Splits searches into those that name the brand and the others. */
export const splitBrand = (
  entries: readonly Entry[],
  brand: string,
): { brand: Totals; other: Totals } | undefined => {
  const names = brand
    .toLowerCase()
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  if (!names.length) return undefined;
  /** Says whether a search names the brand, also when it is written with other gaps. */
  const isBrand = ({ key }: Entry) => {
    const text = key.toLowerCase();
    return names.some(
      (name) =>
        text.includes(name) ||
        text.replace(/\s/g, "").includes(name.replace(/\s/g, "")),
    );
  };
  return {
    brand: sumEntries(entries.filter(isBrand)),
    other: sumEntries(entries.filter((entry) => !isBrand(entry))),
  };
};

export type Change = Entry & { change: number };

/** Rows whose clicks changed most against the earlier period, losses first. */
export const findChanges = (entries: readonly Entry[]): Change[] =>
  entries
    .flatMap((entry) =>
      entry.before && entry.before.clicks !== entry.clicks
        ? [{ ...entry, change: entry.clicks - entry.before.clicks }]
        : [],
    )
    .sort((a, b) => a.change - b.change);

/** Suggests how often a row must have been seen to count: high enough to leave out chance, low enough for small sites. */
export const suggestLeastSeen = (entries: readonly Entry[]): number => {
  const sorted = entries
    .map(({ impressions }) => impressions)
    .sort((a, b) => b - a);
  const typical = sorted[Math.min(100, Math.floor(sorted.length / 3))] ?? 0;
  return [200, 100, 50, 20].find((step) => typical >= step) ?? 10;
};
