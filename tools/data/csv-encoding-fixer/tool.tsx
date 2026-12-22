"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";

import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { parseCsv } from "../_table/csv";
import { ResultPreview } from "../_table/csv-output";
import { FileDrop } from "../_table/file-drop";
import { formatBytes, formatCount } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import {
  countReplacement,
  decodeAs,
  detectEncoding,
  ENCODINGS,
  repairMojibake,
  type Encoding,
} from "./logic";

const PREVIEW_ROWS = 200;

const CONFIDENCE = {
  certain: "marked in the file",
  likely: "detected",
  guess: "best guess",
} as const;

/** CSV encoding fixer: reads a file in the right encoding, repairs garbled characters and saves it as UTF-8 for Excel. */
const CsvEncodingFixer = () => {
  const [file, setFile] = useState<{
    name: string;
    size: number;
    bytes: Uint8Array;
  } | null>(null);
  const [pasted, setPasted] = useState("");
  const [readAs, setReadAs] = useState<Encoding | "auto">("auto");
  const [repair, setRepair] = useState(true);
  const [bom, setBom] = useState(true);
  const [error, setError] = useState("");

  const detection = useMemo(() => file && detectEncoding(file.bytes), [file]);
  const encoding: Encoding =
    readAs === "auto" ? (detection?.encoding ?? "utf-8") : readAs;
  const deferredPasted = useDeferredValue(pasted);
  const decoded = useMemo(
    () => (file ? decodeAs(file.bytes, encoding) : deferredPasted),
    [file, encoding, deferredPasted],
  );
  const fixed = useMemo(
    () => (repair ? repairMojibake(decoded) : { text: decoded, fixed: 0 }),
    [decoded, repair],
  );
  const unreadable = useMemo(() => countReplacement(fixed.text), [fixed]);
  const previewRows = useMemo(
    () =>
      fixed.text.trim()
        ? parseCsv(fixed.text, { maxRows: PREVIEW_ROWS }).rows
        : null,
    [fixed],
  );

  /** Keeps the chosen file's raw bytes so it can be read in any encoding. */
  const open = async (chosen: File) => {
    try {
      setFile({
        name: chosen.name,
        size: chosen.size,
        bytes: new Uint8Array(await chosen.arrayBuffer()),
      });
      setReadAs("auto");
      setError("");
    } catch {
      setError(`${chosen.name} couldn't be read.`);
    }
  };

  const encodingOptions: { value: Encoding | "auto"; label: string }[] = [
    {
      value: "auto",
      label: detection
        ? `Automatic: ${ENCODINGS.find((entry) => entry.value === detection.encoding)?.label}`
        : "Automatic",
    },
    ...ENCODINGS,
  ];

  return (
    <div className="space-y-4">
      {file ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-4 py-3">
          <FileText className="size-5 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted">
              {formatBytes(file.size)}
              {detection &&
                ` · ${detection.ascii ? "plain ASCII, readable in any encoding" : `${ENCODINGS.find((entry) => entry.value === detection.encoding)?.label} (${CONFIDENCE[detection.confidence]})`}`}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
            <X aria-hidden="true" />
            Close
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <FileDrop
            accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
            onFiles={([chosen]) => void open(chosen)}
            title="Drop the CSV file with odd characters"
            hint="The raw bytes are read on your device, so any encoding can be tried"
            className="min-h-48"
          />
          <label className="space-y-2">
            <span className="text-sm font-medium text-muted">
              Or paste garbled text, such as Ã© or â‚¹
            </span>
            <Textarea
              value={pasted}
              onChange={(event) => setPasted(event.target.value)}
              placeholder={"Name,City,Amount\nJosÃ©,Pune,â‚¹500"}
              className="min-h-48 font-mono text-[13px]"
              spellCheck={false}
            />
          </label>
        </div>
      )}
      {error && <StatusLine error={error} />}

      <OptionBar>
        {file && (
          <InlineSelect
            label="Read as"
            value={readAs}
            options={encodingOptions}
            onChange={setReadAs}
          />
        )}
        <Checkbox
          label="Repair garbled characters (Ã©, â‚¹, â€™)"
          checked={repair}
          onChange={(event) => setRepair(event.target.checked)}
        />
        <Checkbox
          label="Save with UTF-8 marker for Excel"
          checked={bom}
          onChange={(event) => setBom(event.target.checked)}
        />
      </OptionBar>

      {fixed.text && (
        <StatusLine
          error={
            unreadable
              ? `${formatCount(unreadable)} ${unreadable === 1 ? "character" : "characters"} can't be read as ${ENCODINGS.find((entry) => entry.value === encoding)?.label}. Try another Read as option.`
              : undefined
          }
          success={
            fixed.fixed
              ? `${formatCount(fixed.fixed)} garbled ${fixed.fixed === 1 ? "character" : "characters"} repaired`
              : "No garbled characters found"
          }
        />
      )}

      {previewRows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={previewRows}
            hasHeader
            caption={`First ${PREVIEW_ROWS} rows, as they will be saved`}
          />
          <OutputPanel
            id="encoding-output"
            label="UTF-8 result"
            value={(bom ? "\uFEFF" : "") + fixed.text}
            filename={file?.name ?? "fixed.csv"}
            mime="text/csv;charset=utf-8"
            placeholder="The fixed text appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvEncodingFixer;
