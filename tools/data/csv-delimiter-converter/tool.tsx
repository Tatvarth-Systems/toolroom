"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  DELIMITER_OPTIONS,
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  IssueList,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { delimiterName, type Delimiter } from "../_table/csv";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { ORDERS_CSV } from "../_table/samples";
import { convertDelimiter } from "./logic";

const QUOTES = [
  { value: "minimal", label: "Only when needed" },
  { value: "all", label: "Every cell" },
] as const;

const LINE_ENDINGS = [
  { value: "\r\n", label: "Windows (CRLF)" },
  { value: "\n", label: "Mac and Linux (LF)" },
] as const;

/** Changes a delimited file's separator, quoting and line endings, e.g. CSV to TSV or comma to semicolon. */
const CsvDelimiterConverter = () => {
  const source = useDataSource();
  const [from, setFrom] = useState<Delimiter | "auto">("auto");
  const [to, setTo] = useState<Delimiter>(";");
  const [quote, setQuote] = useState<"minimal" | "all">("minimal");
  const [lineEnding, setLineEnding] = useState<"\r\n" | "\n">("\r\n");
  const [bom, setBom] = useState(false);

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () => convertDelimiter(text, { from, to, quote, lineEnding, bom }),
    [text, from, to, quote, lineEnding, bom],
  );
  const extension = to === "\t" ? "tsv" : "csv";

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="From"
          value={from}
          options={INPUT_DELIMITER_OPTIONS}
          onChange={setFrom}
        />
        <InlineSelect
          label="To"
          value={to}
          options={DELIMITER_OPTIONS}
          onChange={setTo}
        />
        <InlineSelect
          label="Line endings"
          value={lineEnding}
          options={LINE_ENDINGS}
          onChange={setLineEnding}
        />
        <SegmentedControl
          label="Quote cells"
          options={QUOTES}
          value={quote}
          onChange={setQuote}
        />
        <Checkbox
          label="UTF-8 marker for Excel"
          checked={bom}
          onChange={(event) => setBom(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Input"
          accept=".csv,.tsv,.txt,.psv,text/csv,text/tab-separated-values,text/plain"
          placeholder={"Paste CSV, TSV or other delimited text, or drop a file"}
          sample={ORDERS_CSV}
        />
        <OutputPanel
          id="delimiter-output"
          label="Output"
          value={result?.output ?? ""}
          filename={renameExtension(source.file?.name, extension)}
          mime={to === "\t" ? "text/tab-separated-values" : "text/csv"}
          placeholder="The converted file appears here"
        />
      </div>

      <StatusLine
        success={
          result
            ? `${formatCount(result.rows)} rows · ${delimiterName(result.from)} to ${delimiterName(to)}`
            : undefined
        }
      />
      {result && <IssueList issues={result.issues} />}
    </div>
  );
};

export default CsvDelimiterConverter;
