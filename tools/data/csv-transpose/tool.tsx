"use client";

import { useDeferredValue, useMemo } from "react";

import { StatusLine } from "../_table/controls";
import {
  CsvOutput,
  ResultPreview,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { transpose } from "./logic";

const SAMPLE = `Metric,Jan,Feb,Mar,Apr
Orders,120,135,160,150
Revenue (₹),"2,45,000","2,80,500","3,10,000","2,95,750"
New customers,34,41,52,47`;

/** CSV transpose: turns rows into columns and columns into rows. */
const CsvTranspose = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const text = useDeferredValue(source.text);
  const { parsed } = useCsvTable(text, false);
  const rows = useMemo(() => parsed && transpose(parsed.rows), [parsed]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="CSV input"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder="Paste CSV or cells copied from a spreadsheet, or drop a file"
          sample={SAMPLE}
        />
        <CsvOutput
          id="transpose-output"
          rows={rows}
          inputDelimiter={parsed?.delimiter}
          options={output}
          fileName={source.file?.name}
          suffix="transposed"
          placeholder="The transposed CSV appears here"
        />
      </div>
      {parsed && rows && (
        <>
          <StatusLine
            success={`${formatCount(parsed.rows.length)} rows × ${formatCount(rows.length)} columns became ${formatCount(rows.length)} rows × ${formatCount(parsed.rows.length)} columns`}
          />
          <ResultPreview rows={rows} hasHeader caption="Transposed data" />
        </>
      )}
    </div>
  );
};

export default CsvTranspose;
