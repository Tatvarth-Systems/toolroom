"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  INDENT_OPTIONS,
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  IssueList,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { delimiterName, type Delimiter } from "../_table/csv";
import { DataInput, useDataSource } from "../_table/data-input";
import {
  formatCount,
  renameExtension,
  type JsonIndent,
} from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { ORDERS_CSV } from "../_table/samples";
import { csvToJson } from "./logic";

const SHAPES = [
  { value: "objects", label: "Objects" },
  { value: "arrays", label: "Arrays" },
] as const;

/** CSV to JSON converter: paste or open a CSV, pick how rows and values are written, copy or download the JSON. */
const CsvToJson = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [shape, setShape] = useState<"objects" | "arrays">("objects");
  const [numbers, setNumbers] = useState(true);
  const [booleans, setBooleans] = useState(true);
  const [nulls, setNulls] = useState(false);
  const [nested, setNested] = useState(false);
  const [indent, setIndent] = useState<JsonIndent>("2");

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      csvToJson(text, {
        delimiter,
        hasHeader,
        shape,
        numbers,
        booleans,
        nulls,
        nested,
        indent,
      }),
    [
      text,
      delimiter,
      hasHeader,
      shape,
      numbers,
      booleans,
      nulls,
      nested,
      indent,
    ],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Separator"
          value={delimiter}
          options={INPUT_DELIMITER_OPTIONS}
          onChange={setDelimiter}
        />
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        <SegmentedControl
          label="Each row as"
          options={SHAPES}
          value={shape}
          onChange={setShape}
        />
        <InlineSelect
          label="Indent"
          value={indent}
          options={INDENT_OPTIONS}
          onChange={setIndent}
        />
      </OptionBar>
      <OptionBar>
        <span className="text-sm text-muted">Convert</span>
        <Checkbox
          label="Numbers"
          checked={numbers}
          onChange={(event) => setNumbers(event.target.checked)}
        />
        <Checkbox
          label="true / false"
          checked={booleans}
          onChange={(event) => setBooleans(event.target.checked)}
        />
        <Checkbox
          label="Empty cells to null"
          checked={nulls}
          onChange={(event) => setNulls(event.target.checked)}
        />
        <Checkbox
          label="Dotted headers to nested objects"
          checked={nested}
          disabled={shape === "arrays"}
          onChange={(event) => setNested(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="CSV input"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder={
            "Paste CSV here or drop a file, e.g.\nname,city\nAsha,Pune"
          }
          sample={ORDERS_CSV}
        />
        <OutputPanel
          id="csv-to-json-output"
          label="JSON output"
          value={result?.output ?? ""}
          filename={renameExtension(source.file?.name, "json")}
          mime="application/json"
          placeholder="JSON appears here"
        />
      </div>

      <StatusLine
        success={
          result
            ? `${formatCount(result.rows)} rows and ${formatCount(result.columns)} columns converted · ${delimiterName(result.delimiter)}-separated`
            : undefined
        }
      />
      {result && <IssueList issues={result.issues} />}
    </div>
  );
};

export default CsvToJson;
