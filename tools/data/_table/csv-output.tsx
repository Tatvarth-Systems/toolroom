"use client";

import { useMemo, useState, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";

import { DELIMITER_OPTIONS, InlineSelect } from "./controls";
import { parseCsv, writeCsv, type CsvParseResult, type Delimiter } from "./csv";
import { DataGrid } from "./data-grid";
import { renameExtension } from "./format";
import { OutputPanel } from "./output-panel";
import { toTable, type Table } from "./table";

export const OUTPUT_DELIMITER_OPTIONS = [
  { value: "same", label: "Same as input" },
  ...DELIMITER_OPTIONS,
] as const satisfies readonly { value: Delimiter | "same"; label: string }[];

/** Parses pasted or opened CSV once and splits off the header row when there is one. */
export const useCsvTable = (
  text: string,
  hasHeader: boolean,
): { parsed: CsvParseResult | null; table: Table | null } =>
  useMemo(() => {
    if (!text.trim()) return { parsed: null, table: null };
    const parsed = parseCsv(text);
    return { parsed, table: toTable(parsed.rows, hasHeader) };
  }, [text, hasHeader]);

/** Remembers how a cleanup tool should write its CSV: which separator and whether to add Excel's UTF-8 marker. */
export const useCsvWriteOptions = () => {
  const [delimiter, setDelimiter] = useState<Delimiter | "same">("same");
  const [bom, setBom] = useState(false);
  return { delimiter, setDelimiter, bom, setBom };
};

export type CsvWriteState = ReturnType<typeof useCsvWriteOptions>;

/** Separator and UTF-8 marker controls for a CSV result. */
export const CsvWriteControls = ({ options }: { options: CsvWriteState }) => (
  <>
    <InlineSelect
      label="Separator"
      value={options.delimiter}
      options={OUTPUT_DELIMITER_OPTIONS}
      onChange={options.setDelimiter}
    />
    <Checkbox
      label="Excel marker"
      checked={options.bom}
      onChange={(event) => options.setBom(event.target.checked)}
    />
  </>
);

/** Picks the separator to write: the chosen one, or the input's own. */
export const resolveDelimiter = (
  chosen: Delimiter | "same",
  input: Delimiter | undefined,
): Delimiter => (chosen === "same" ? (input ?? ",") : chosen);

type CsvOutputProps = {
  id: string;
  /** Every row to write, header row included. Null shows the placeholder. */
  rows: string[][] | null;
  inputDelimiter: Delimiter | undefined;
  options: CsvWriteState;
  /** The input file's name, used to name the download. */
  fileName: string | undefined;
  /** Added to the download's name, e.g. "deduplicated". */
  suffix: string;
  placeholder: string;
  label?: string;
  /** More controls shown before the separator choice. */
  controls?: ReactNode;
};

/** Output box for a cleanup tool: writes rows as CSV with the chosen separator, with Copy and Download. */
export const CsvOutput = ({
  id,
  rows,
  inputDelimiter,
  options,
  fileName,
  suffix,
  placeholder,
  label = "Result",
  controls,
}: CsvOutputProps) => {
  const delimiter = resolveDelimiter(options.delimiter, inputDelimiter);
  const output = useMemo(
    () => (rows ? writeCsv(rows, { delimiter, bom: options.bom }) : ""),
    [rows, delimiter, options.bom],
  );
  const base = (fileName ?? "data").replace(/\.[^.]+$/, "") || "data";
  return (
    <OutputPanel
      id={id}
      label={label}
      value={output}
      filename={renameExtension(
        `${base}-${suffix}`,
        delimiter === "\t" ? "tsv" : "csv",
      )}
      mime={delimiter === "\t" ? "text/tab-separated-values" : "text/csv"}
      placeholder={placeholder}
      controls={
        <>
          {controls}
          <CsvWriteControls options={options} />
        </>
      }
    />
  );
};

/** Preview grid of a result's rows, with the first row as the header when there is one. */
export const ResultPreview = ({
  rows,
  hasHeader,
  caption,
  height = 320,
}: {
  rows: string[][];
  hasHeader: boolean;
  caption: string;
  height?: number;
}) => {
  const table = useMemo(() => toTable(rows, hasHeader), [rows, hasHeader]);
  return (
    table.headers.length > 0 && (
      <DataGrid
        headers={table.headers}
        rows={table.rows}
        height={height}
        caption={caption}
      />
    )
  );
};
