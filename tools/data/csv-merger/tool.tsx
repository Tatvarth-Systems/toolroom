"use client";

import { useMemo, useState } from "react";
import { Eraser, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { OptionBar, StatusLine } from "../_table/controls";
import { delimiterName } from "../_table/csv";
import {
  CsvOutput,
  ResultPreview,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { FileDrop } from "../_table/file-drop";
import { FileChips, useTextFiles } from "../_table/file-list";
import { formatCount } from "../_table/format";
import { mergeCsv } from "./logic";

const MODES = [
  { value: "names", label: "By header name" },
  { value: "position", label: "By position" },
] as const;

const SAMPLES: [string, string][] = [
  [
    "orders-pune.csv",
    "Order ID,Customer,Amount,Date\n1001,Asha Rao,2450,2026-11-02\n1002,Ravi Kumar,899,2026-11-02",
  ],
  [
    "orders-delhi.csv",
    "order_id;customer;date;amount;coupon\n2001;Neha Gupta;2026-11-03;1575.50;DIWALI10",
  ],
  [
    "orders-chennai.csv",
    "ORDER ID,CUSTOMER,AMOUNT,DATE\n3001,Fatima Shaikh,6120,2026-11-04",
  ],
];

/** CSV merger: combines several CSV files into one, lining up columns by name even when their order differs. */
const CsvMerger = () => {
  const files = useTextFiles();
  const output = useCsvWriteOptions();
  const [mode, setMode] = useState<"names" | "position">("names");
  const [hasHeader, setHasHeader] = useState(true);
  const [looseNames, setLooseNames] = useState(true);
  const [sourceColumn, setSourceColumn] = useState(true);

  const result = useMemo(
    () =>
      files.files.length
        ? mergeCsv(
            files.files.map((file) => ({ name: file.name, text: file.text })),
            { mode, hasHeader, looseNames, sourceColumn },
          )
        : null,
    [files.files, mode, hasHeader, looseNames, sourceColumn],
  );
  const rows = useMemo(
    () =>
      result &&
      (result.headers ? [result.headers, ...result.rows] : result.rows),
    [result],
  );

  return (
    <div className="space-y-4">
      <FileDrop
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        multiple
        onFiles={(chosen) => void files.add(chosen)}
        title="Drop the CSV files to combine"
        hint="Add as many as you like, in the order they should appear · read on your device, never uploaded"
      />
      <div className="flex flex-wrap items-center gap-2">
        <FileChips files={files.files} onRemove={files.remove} />
        <div className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              void files.add(
                SAMPLES.map(
                  ([name, text]) =>
                    new File([text], name, { type: "text/csv" }),
                ),
              )
            }
          >
            <Sparkles aria-hidden="true" />
            Sample files
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={files.clear}
            disabled={!files.files.length}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      {files.error && <StatusLine error={files.error} />}

      <OptionBar>
        <Checkbox
          label="Files have a header row"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        {hasHeader && (
          <SegmentedControl
            label="Line up columns"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
        )}
        {hasHeader && mode === "names" && (
          <Checkbox
            label="Ignore case and spaces in headers"
            checked={looseNames}
            onChange={(event) => setLooseNames(event.target.checked)}
          />
        )}
        <Checkbox
          label="Add a Source file column"
          checked={sourceColumn}
          onChange={(event) => setSourceColumn(event.target.checked)}
        />
      </OptionBar>

      {result && (
        <section aria-label="Files combined" className="space-y-1">
          <StatusLine
            success={`${formatCount(result.files.length)} ${result.files.length === 1 ? "file" : "files"} · ${formatCount(result.rows.length)} rows${result.headers ? ` · ${formatCount(result.headers.length)} columns` : ""}`}
          />
          <ul className="space-y-0.5 text-sm text-muted">
            {result.files.map((file, index) => (
              <li key={`${index}-${file.name}`}>
                <span className="font-medium text-foreground">{file.name}</span>
                : {formatCount(file.rows)} {file.rows === 1 ? "row" : "rows"},{" "}
                {delimiterName(file.delimiter)}-separated
                {file.missing.length > 0 &&
                  ` · no ${file.missing.join(", ")} (left empty)`}
              </li>
            ))}
          </ul>
        </section>
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader={Boolean(result?.headers)}
            caption="Combined data"
          />
          <CsvOutput
            id="merger-output"
            rows={rows}
            inputDelimiter={result?.files[0]?.delimiter}
            options={output}
            fileName="combined"
            suffix={`${formatCount(result?.files.length ?? 0)}-files`}
            placeholder="The combined CSV appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvMerger;
