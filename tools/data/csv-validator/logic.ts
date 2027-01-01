import { looksLikeFormula, parseCsv, type Delimiter } from "../_table/csv";
import { hasInvisible } from "../_table/invisible";
import { isStrictNumber, parseLooseNumber } from "../_table/table";
import { repairMojibake } from "../csv-encoding-fixer/logic";

export type Severity = "error" | "warning" | "info";

export type Finding = {
  severity: Severity;
  /** Short name of the check, e.g. "Wrong number of fields". */
  rule: string;
  message: string;
  /** Line numbers where it happens (the first few), 1-based. */
  lines: number[];
  /** How many times it happens in total. */
  count: number;
  column?: string;
};

export type ValidationReport = {
  delimiter: Delimiter;
  rows: number;
  columns: number;
  findings: Finding[];
};

export type ValidateOptions = {
  delimiter: Delimiter | "auto";
  hasHeader: boolean;
};

const EXAMPLE_LINES = 5;
const SEVERITY_ORDER: Record<Severity, number> = {
  error: 0,
  warning: 1,
  info: 2,
};
/** Letters that garbled text starts with, checked first because most cells have none. */
const MAYBE_GARBLED = /[ÂÃÄÅÐÑÎÏØÙÚÛâãäåæçèéàáêëìíîïðñòó]/;

/** Tells whether a cell holds UTF-8 text that was read in a Western encoding, such as Ã© or à¤¨. */
const isGarbled = (cell: string): boolean =>
  MAYBE_GARBLED.test(cell) && repairMojibake(cell).fixed > 0;

/** Collects findings, merging repeats of the same kind and keeping the first few line numbers and a total. */
const createTally = () => {
  const entries = new Map<string, Finding>();
  /** Records one occurrence. */
  const add = (
    key: string,
    base: Omit<Finding, "lines" | "count">,
    line: number,
  ) => {
    const entry = entries.get(key) ?? { ...base, lines: [], count: 0 };
    entry.count += 1;
    if (entry.lines.length < EXAMPLE_LINES) entry.lines.push(line);
    entries.set(key, entry);
  };
  /** Returns everything recorded. */
  const values = (): Finding[] => [...entries.values()];
  return { add, values };
};

/** Checks a CSV file for structural problems and suspicious values, reporting line numbers. */
export const validateCsv = (
  text: string,
  options: ValidateOptions,
): ValidationReport | null => {
  if (!text.trim()) return null;
  const tally = createTally();
  const parsed = parseCsv(text, {
    delimiter: options.delimiter,
    skipEmptyLines: false,
  });

  for (const issue of parsed.issues) {
    tally.add(
      `parse:${issue.message}`,
      { severity: "error", rule: "Broken quoting", message: issue.message },
      issue.line,
    );
  }

  for (const line of parsed.bareQuotes)
    tally.add(
      "bare-quote",
      {
        severity: "warning",
        rule: "Quote in an unquoted value",
        message:
          "Has a \" although the value isn't in quotes, which strict programs refuse",
      },
      line,
    );

  // Blank lines are kept by this parse so they can be reported; drop them from everything else.
  const rows: { cells: string[]; line: number }[] = [];
  parsed.rows.forEach((cells, index) => {
    const line = parsed.lines[index];
    if (cells.length === 1 && cells[0] === "") {
      tally.add(
        "blank",
        {
          severity: "warning",
          rule: "Blank line",
          message: "Empty line in the middle of the data",
        },
        line,
      );
    } else {
      rows.push({ cells, line });
    }
  });
  if (!rows.length)
    return {
      delimiter: parsed.delimiter,
      rows: 0,
      columns: 0,
      findings: tally.values(),
    };

  const header = options.hasHeader ? rows[0] : null;
  const body = options.hasHeader ? rows.slice(1) : rows;
  const width = header
    ? header.cells.length
    : rows.reduce((counts, row) => Math.max(counts, row.cells.length), 0);
  const names = header
    ? header.cells
    : Array.from({ length: width }, (_, index) => `Column ${index + 1}`);
  /** Names a column for messages. */
  const columnName = (index: number) =>
    names[index]?.trim() || `Column ${index + 1}`;

  /** Looks for damaged, invisible and formula-like text in one cell. */
  const checkCell = (cell: string, index: number, line: number) => {
    const column = columnName(index);
    if (cell.includes("\uFFFD")) {
      tally.add(
        `replacement:${index}`,
        {
          severity: "error",
          rule: "Unreadable characters",
          message:
            "Contains �, so the file was probably read in the wrong encoding",
          column,
        },
        line,
      );
    } else if (isGarbled(cell)) {
      tally.add(
        `mojibake:${index}`,
        {
          severity: "warning",
          rule: "Garbled characters",
          message:
            "Contains sequences like Ã© or â‚¹, a sign of an encoding mix-up",
          column,
        },
        line,
      );
    }
    if (hasInvisible(cell) || cell.includes("\u00A0")) {
      tally.add(
        `invisible:${index}`,
        {
          severity: "warning",
          rule: "Invisible characters",
          message: "Contains zero-width, non-breaking or control characters",
          column,
        },
        line,
      );
    }
    if (looksLikeFormula(cell)) {
      tally.add(
        `formula:${index}`,
        {
          severity: "warning",
          rule: "Formula-like value",
          message:
            "Starts with =, +, - or @, so a spreadsheet may run it as a formula",
          column,
        },
        line,
      );
    }
  };

  if (header) {
    header.cells.forEach((name, index) => checkCell(name, index, header.line));
    const seen = new Map<string, number>();
    header.cells.forEach((name, index) => {
      if (name.trim() === "") {
        tally.add(
          `empty-header:${index}`,
          {
            severity: "error",
            rule: "Missing header",
            message: `Column ${index + 1} has no name`,
            column: `Column ${index + 1}`,
          },
          header.line,
        );
      }
      if (name !== name.trim()) {
        tally.add(
          `header-space:${index}`,
          {
            severity: "warning",
            rule: "Spaces in header",
            message: `“${name}” has spaces at the start or end`,
            column: name.trim(),
          },
          header.line,
        );
      }
      const key = name.trim().toLowerCase();
      if (key && seen.has(key)) {
        tally.add(
          `duplicate-header:${key}`,
          {
            severity: "error",
            rule: "Duplicate header",
            message: `“${name.trim()}” appears more than once`,
            column: name.trim(),
          },
          header.line,
        );
      }
      seen.set(key, index);
    });
    if (
      header.cells.length > 1 &&
      header.cells.every((cell) => isStrictNumber(cell.trim()))
    ) {
      tally.add(
        "header-data",
        {
          severity: "warning",
          rule: "Header looks like data",
          message:
            "The first row is all numbers. Does this file have a header row?",
        },
        header.line,
      );
    }
  }

  const fullRows = new Map<string, number>();
  for (const row of body) {
    if (row.cells.length !== width) {
      tally.add(
        `width:${row.cells.length}`,
        {
          severity: "error",
          rule: "Wrong number of fields",
          message: `Rows with ${row.cells.length} ${row.cells.length === 1 ? "field" : "fields"} instead of ${width}`,
        },
        row.line,
      );
    }
    const joined = row.cells.join("\u0000");
    if (fullRows.has(joined)) {
      tally.add(
        "duplicate-row",
        {
          severity: "info",
          rule: "Duplicate row",
          message: "Rows that exactly repeat an earlier row",
        },
        row.line,
      );
    } else {
      fullRows.set(joined, row.line);
    }
    row.cells.forEach((cell, index) => {
      checkCell(cell, index, row.line);
      if (cell !== "" && cell !== cell.trim()) {
        tally.add(
          `space:${index}`,
          {
            severity: "warning",
            rule: "Extra spaces",
            message: "Values with spaces at the start or end",
            column: columnName(index),
          },
          row.line,
        );
      }
    });
  }

  // A column that is mostly numbers but has some text usually means typos or placeholders such as "n/a".
  for (let index = 0; index < width; index += 1) {
    const values = body
      .map((row) => ({
        value: (row.cells[index] ?? "").trim(),
        line: row.line,
      }))
      .filter((entry) => entry.value !== "");
    if (!values.length) {
      if (body.length) {
        tally.add(
          `empty-column:${index}`,
          {
            severity: "info",
            rule: "Empty column",
            message: "Has no values in any row",
            column: columnName(index),
          },
          (header ?? rows[0]).line,
        );
      }
      continue;
    }
    const numeric = values.filter(
      (entry) =>
        parseLooseNumber(entry.value) !== null || isStrictNumber(entry.value),
    );
    if (
      numeric.length >= values.length * 0.8 &&
      numeric.length < values.length
    ) {
      for (const entry of values) {
        if (
          parseLooseNumber(entry.value) === null &&
          !isStrictNumber(entry.value)
        ) {
          tally.add(
            `mixed:${index}`,
            {
              severity: "warning",
              rule: "Text in a number column",
              message: "Mostly numbers, but some values aren't",
              column: columnName(index),
            },
            entry.line,
          );
        }
      }
    }
  }

  const findings = tally
    .values()
    .sort(
      (a, b) =>
        SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
        a.lines[0] - b.lines[0],
    );
  return {
    delimiter: parsed.delimiter,
    rows: body.length,
    columns: width,
    findings,
  };
};

/** Writes the report as CSV rows for download. */
export const reportRows = (report: ValidationReport): string[][] => [
  ["Severity", "Check", "Column", "Count", "First lines", "Details"],
  ...report.findings.map((finding) => [
    finding.severity,
    finding.rule,
    finding.column ?? "",
    String(finding.count),
    finding.lines.join(" "),
    finding.message,
  ]),
];
