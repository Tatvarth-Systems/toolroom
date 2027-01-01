/** The separators the data tools recognise, in the order they are tried when guessing. */
export const DELIMITERS = [",", ";", "\t", "|"] as const;

export type Delimiter = (typeof DELIMITERS)[number];

/** Something odd in the input that was worked around rather than rejected. */
export type CsvIssue = { line: number; message: string };

export type CsvParseOptions = {
  /** A fixed separator, or "auto" to guess it from the first rows. */
  delimiter?: Delimiter | "auto";
  /** Leaves out lines with nothing on them; on by default. */
  skipEmptyLines?: boolean;
  /** Stops after this many rows, e.g. to sniff the separator from a sample. */
  maxRows?: number;
};

export type CsvParseResult = {
  rows: string[][];
  delimiter: Delimiter;
  /** 1-based line on which each row starts, for pointing at problems. */
  lines: number[];
  issues: CsvIssue[];
  /** Lines with a quote in the middle of a cell that isn't quoted, such as 5" pipe. */
  bareQuotes: number[];
};

export type CsvWriteOptions = {
  delimiter?: string;
  /** "minimal" quotes only cells that need it; "all" quotes every cell. */
  quote?: "minimal" | "all";
  lineEnding?: "\n" | "\r\n";
  /** Starts the file with a UTF-8 byte order mark so Excel reads ₹ and non-Latin text correctly. */
  bom?: boolean;
  /** Prefixes text that a spreadsheet would run as a formula with an apostrophe; numbers are left alone. */
  guardFormulas?: boolean;
};

const BOM = "\uFEFF";
const SNIFF_ROWS = 20;
const NUMBER_LIKE = /^[+-]?(?:\d[\d,]*(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/** Names a separator for people, e.g. "\t" → "tab". */
export const delimiterName = (delimiter: string): string =>
  ({ ",": "comma", ";": "semicolon", "\t": "tab", "|": "pipe" })[delimiter] ??
  `"${delimiter}"`;

/** Splits CSV text into rows of cells, following RFC 4180 and tolerating the usual departures from it. */
const parseWith = (
  input: string,
  delimiter: string,
  skipEmptyLines: boolean,
  maxRows: number,
): Omit<CsvParseResult, "delimiter"> => {
  const text = input.startsWith(BOM) ? input.slice(1) : input;
  const rows: string[][] = [];
  const lines: number[] = [];
  const issues: CsvIssue[] = [];
  const bareQuotes: number[] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let wasQuoted = false;
  let fieldStarted = false;
  let line = 1;
  let rowLine = 1;
  let i = 0;

  /** Closes the current row, dropping blank lines when asked to. */
  const endRow = () => {
    row.push(field);
    const blank = row.length === 1 && row[0] === "" && !fieldStarted;
    if (!(blank && skipEmptyLines)) {
      rows.push(row);
      lines.push(rowLine);
    }
    row = [];
    field = "";
    fieldStarted = false;
    wasQuoted = false;
  };

  while (i < text.length && rows.length < maxRows) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i += 1;
        const next = text[i];
        if (
          next !== undefined &&
          next !== delimiter &&
          next !== "\n" &&
          next !== "\r"
        ) {
          issues.push({
            line,
            message: "Text after a closing quote was kept as part of the cell.",
          });
        }
        continue;
      }
      if (char === "\n") line += 1;
      if (char === "\r") {
        line += 1;
        if (text[i + 1] === "\n") {
          field += "\r\n";
          i += 2;
          continue;
        }
      }
      field += char;
      i += 1;
      continue;
    }
    if (char === '"' && field === "") {
      quoted = true;
      wasQuoted = true;
      fieldStarted = true;
      i += 1;
      continue;
    }
    if (char === delimiter) {
      row.push(field);
      field = "";
      wasQuoted = false;
      fieldStarted = true;
      i += 1;
      continue;
    }
    if (char === "\n" || char === "\r") {
      endRow();
      i += char === "\r" && text[i + 1] === "\n" ? 2 : 1;
      line += 1;
      rowLine = line;
      continue;
    }
    if (char === '"' && !wasQuoted && bareQuotes.at(-1) !== line)
      bareQuotes.push(line);
    field += char;
    fieldStarted = true;
    i += 1;
  }

  if (quoted) {
    issues.push({
      line: rowLine,
      message:
        "A quote opened on this line is never closed, so the rest of the file was read as one cell.",
    });
  }
  if (rows.length < maxRows && (field !== "" || row.length > 0 || fieldStarted))
    endRow();
  return { rows, lines, issues, bareQuotes };
};

/** Guesses the separator by finding the one that splits the first rows into the same, largest number of cells. */
export const detectDelimiter = (text: string): Delimiter => {
  const sample = text.slice(0, 64 * 1024);
  let best: { delimiter: Delimiter; score: number } = {
    delimiter: ",",
    score: 0,
  };
  for (const delimiter of DELIMITERS) {
    const { rows } = parseWith(sample, delimiter, true, SNIFF_ROWS);
    // The last sampled row may be cut off mid-way, so judge on the others when there are enough.
    const judged = rows.length > 2 ? rows.slice(0, -1) : rows;
    const counts = judged.map((r) => r.length);
    const widest = Math.max(0, ...counts);
    if (widest < 2) continue;
    const consistent = counts.filter((count) => count === widest).length;
    // A separator that is missing from the header row is more likely part of the values, such as a decimal comma.
    const score =
      widest * (consistent / counts.length) * (counts[0] === widest ? 1 : 0.25);
    if (score > best.score) best = { delimiter, score };
  }
  return best.delimiter;
};

/** Parses CSV, TSV or other delimited text into rows of cells, noting anything it had to work around. */
export const parseCsv = (
  text: string,
  {
    delimiter = "auto",
    skipEmptyLines = true,
    maxRows = Infinity,
  }: CsvParseOptions = {},
): CsvParseResult => {
  const chosen = delimiter === "auto" ? detectDelimiter(text) : delimiter;
  return {
    ...parseWith(text, chosen, skipEmptyLines, maxRows),
    delimiter: chosen,
  };
};

/** Returns whether a cell would be read as a formula by Excel, Sheets or LibreOffice. */
export const looksLikeFormula = (cell: string): boolean =>
  /^[=+\-@\t\r\n＝＋－＠]/.test(cell) && !NUMBER_LIKE.test(cell);

/** Writes one cell, quoting and guarding it as asked. */
const writeCell = (
  cell: string,
  delimiter: string,
  quoteAll: boolean,
  guard: boolean,
): string => {
  const value = guard && looksLikeFormula(cell) ? `'${cell}` : cell;
  const needsQuotes =
    quoteAll ||
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r") ||
    /^\s|\s$/.test(value);
  return needsQuotes ? `"${value.replaceAll('"', '""')}"` : value;
};

/** Turns rows of cells back into delimited text. */
export const writeCsv = (
  rows: readonly (readonly string[])[],
  {
    delimiter = ",",
    quote = "minimal",
    lineEnding = "\r\n",
    bom = false,
    guardFormulas = false,
  }: CsvWriteOptions = {},
): string => {
  const body = rows
    .map((cells) =>
      cells
        .map((cell) =>
          writeCell(cell, delimiter, quote === "all", guardFormulas),
        )
        .join(delimiter),
    )
    .join(lineEnding);
  return bom ? BOM + body : body;
};
