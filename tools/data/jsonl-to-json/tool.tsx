"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  errorText,
  INDENT_OPTIONS,
  InlineSelect,
  IssueList,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import {
  formatCount,
  renameExtension,
  type JsonIndent,
} from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { jsonlToJson, jsonToJsonl, type Direction } from "./logic";

const DIRECTIONS = [
  { value: "jsonl-to-json", label: "JSON Lines → JSON" },
  { value: "json-to-jsonl", label: "JSON → JSON Lines" },
] as const;

const SAMPLE_JSONL = `{"ts":"2026-12-01T09:14:02Z","level":"info","msg":"order created","order":1001}
{"ts":"2026-12-01T09:14:05Z","level":"warn","msg":"payment retry","order":1001,"attempt":2}
{"ts":"2026-12-01T09:15:40Z","level":"info","msg":"order paid","order":1001,"amount":2450}`;

const SAMPLE_JSON = `[
  { "prompt": "What is GST?", "completion": "A tax on the supply of goods and services in India." },
  { "prompt": "What is a PIN code?", "completion": "A six-digit postal code used by India Post." }
]`;

/** Converts between JSON Lines (NDJSON) and a JSON array in either direction. */
const JsonlToJson = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<Direction>("jsonl-to-json");
  const [indent, setIndent] = useState<JsonIndent>("2");
  const toJson = direction === "jsonl-to-json";

  const text = useDeferredValue(source.text);
  const fromLines = useMemo(
    () => (toJson ? jsonlToJson(text, indent) : null),
    [text, toJson, indent],
  );
  const toLines = useMemo(
    () => (!toJson && text.trim() ? jsonToJsonl(text) : null),
    [text, toJson],
  );
  const output = fromLines?.output ?? (toLines?.ok ? toLines.output : "");

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(toJson ? "json-to-jsonl" : "jsonl-to-json");
    source.setText(output);
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Direction"
          options={DIRECTIONS}
          value={direction}
          onChange={setDirection}
        />
        {toJson && (
          <InlineSelect
            label="Indent"
            value={indent}
            options={INDENT_OPTIONS}
            onChange={setIndent}
          />
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={swap}
          disabled={!output}
          className="ml-auto"
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap
        </Button>
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label={toJson ? "JSON Lines input" : "JSON input"}
          accept={
            toJson
              ? ".jsonl,.ndjson,.ldjson,.json,.log,.txt"
              : ".json,application/json,text/plain"
          }
          placeholder={
            toJson
              ? "Paste JSON Lines here, one object per line"
              : "Paste a JSON array here"
          }
          sample={toJson ? SAMPLE_JSONL : SAMPLE_JSON}
        />
        <OutputPanel
          id="jsonl-output"
          label={toJson ? "JSON output" : "JSON Lines output"}
          value={output}
          filename={renameExtension(
            source.file?.name,
            toJson ? "json" : "jsonl",
          )}
          mime={toJson ? "application/json" : "application/x-ndjson"}
          placeholder={
            toJson
              ? "A JSON array appears here"
              : "One JSON value per line appears here"
          }
        />
      </div>

      <StatusLine
        error={toLines && !toLines.ok ? errorText(toLines.error) : undefined}
        success={
          fromLines
            ? `${formatCount(fromLines.records)} records read`
            : toLines?.ok
              ? `${formatCount(toLines.records)} records written`
              : undefined
        }
      />
      {fromLines && <IssueList issues={fromLines.issues} />}
    </div>
  );
};

export default JsonlToJson;
