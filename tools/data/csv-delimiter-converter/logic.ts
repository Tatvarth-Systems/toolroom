import {
  parseCsv,
  writeCsv,
  type CsvIssue,
  type CsvWriteOptions,
  type Delimiter,
} from "../_table/csv";

export type DelimiterOptions = Required<
  Omit<CsvWriteOptions, "delimiter" | "guardFormulas">
> & {
  from: Delimiter | "auto";
  to: Delimiter;
};

export type DelimiterResult = {
  output: string;
  rows: number;
  from: Delimiter;
  issues: CsvIssue[];
};

/** Rewrites delimited text with another separator, quoting and line ending; returns null for empty input. */
export const convertDelimiter = (
  text: string,
  options: DelimiterOptions,
): DelimiterResult | null => {
  if (!text.trim()) return null;
  const parsed = parseCsv(text, { delimiter: options.from });
  return {
    output: writeCsv(parsed.rows, {
      delimiter: options.to,
      quote: options.quote,
      lineEnding: options.lineEnding,
      bom: options.bom,
    }),
    rows: parsed.rows.length,
    from: parsed.delimiter,
    issues: parsed.issues,
  };
};
