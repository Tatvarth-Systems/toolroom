"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";

import {
  DELIMITER_OPTIONS,
  InlineSelect,
  Notes,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import type { Delimiter } from "../_table/csv";
import { DataGrid, gridSummary } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { repeatedNote } from "../_table/exact-json";
import { renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { ORDERS_JSON } from "../_table/samples";
import { jsonToCsv, type ArrayMode } from "./logic";

const ARRAY_OPTIONS = [
  { value: "join", label: "Join values with ;" },
  { value: "json", label: "Keep as JSON" },
  { value: "columns", label: "One column per item" },
] as const satisfies readonly { value: ArrayMode; label: string }[];

/** JSON to CSV converter: flattens records into columns, with a table preview of the result. */
const JsonToCsv = () => {
  const source = useDataSource();
  const [path, setPath] = useState<string | undefined>(undefined);
  const [arrays, setArrays] = useState<ArrayMode>("join");
  const [delimiter, setDelimiter] = useState<Delimiter>(",");
  const [header, setHeader] = useState(true);
  const [bom, setBom] = useState(false);
  const [guardFormulas, setGuardFormulas] = useState(false);

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      text.trim()
        ? jsonToCsv(text, {
            path,
            arrays,
            delimiter,
            header,
            bom,
            guardFormulas,
          })
        : null,
    [text, path, arrays, delimiter, header, bom, guardFormulas],
  );
  const ok = result?.ok ? result : null;
  const choices = ok?.sources ?? [];

  return (
    <div className="space-y-4">
      <OptionBar>
        {choices.length > 1 && (
          <InlineSelect
            label="Rows from"
            value={ok?.path ?? ""}
            options={choices.map((choice) => ({
              value: choice.path,
              label: `${choice.path || "Top level"} (${choice.count})`,
            }))}
            onChange={setPath}
          />
        )}
        <InlineSelect
          label="Lists"
          value={arrays}
          options={ARRAY_OPTIONS}
          onChange={setArrays}
        />
        <InlineSelect
          label="Separator"
          value={delimiter}
          options={DELIMITER_OPTIONS}
          onChange={setDelimiter}
        />
        <Checkbox
          label="Header row"
          checked={header}
          onChange={(event) => setHeader(event.target.checked)}
        />
        <Checkbox
          label="UTF-8 marker for Excel"
          checked={bom}
          onChange={(event) => setBom(event.target.checked)}
        />
        <Checkbox
          label="Protect against formulas"
          checked={guardFormulas}
          onChange={(event) => setGuardFormulas(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="JSON input"
          accept=".json,application/json,text/plain"
          placeholder={
            'Paste JSON here or drop a file, e.g.\n[{"name": "Asha", "city": "Pune"}]'
          }
          sample={ORDERS_JSON}
        />
        <OutputPanel
          id="json-to-csv-output"
          label="CSV output"
          value={ok?.output ?? ""}
          filename={renameExtension(
            source.file?.name,
            delimiter === "\t" ? "tsv" : "csv",
          )}
          mime={delimiter === "\t" ? "text/tab-separated-values" : "text/csv"}
          placeholder="CSV appears here"
        />
      </div>

      <StatusLine
        error={
          result && !result.ok
            ? `${result.error.message}${result.error.line ? ` (line ${result.error.line}, column ${result.error.column})` : ""}`
            : undefined
        }
        success={
          ok
            ? gridSummary(
                ok.table.rows.length,
                ok.table.rows.length,
                ok.table.headers.length,
              )
            : undefined
        }
      />
      <Notes notes={repeatedNote(ok?.repeated ?? [])} />
      {ok && ok.table.rows.length > 0 && (
        <DataGrid
          headers={ok.table.headers}
          rows={ok.table.rows}
          height={320}
          caption="Preview of the CSV rows"
        />
      )}
    </div>
  );
};

export default JsonToCsv;
