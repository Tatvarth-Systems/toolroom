"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  errorText,
  INDENT_OPTIONS,
  InlineSelect,
  Notes,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { renameExtension, type JsonIndent } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { useBrowserModule } from "../_table/use-browser-module";
import type { Direction } from "./logic";

/** Loads the YAML library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const DIRECTIONS = [
  { value: "yaml-to-json", label: "YAML → JSON" },
  { value: "json-to-yaml", label: "JSON → YAML" },
] as const;

const YAML_INDENTS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
] as const;

const SAMPLE_YAML = `# A small app config
app:
  name: orders-api
  port: 8080
  debug: false
database:
  host: localhost
  pool: 10
features:
  - invoices
  - gst-reports
defaults: &defaults
  currency: INR
  timezone: Asia/Kolkata
india:
  <<: *defaults
  pinRequired: true
`;

const SAMPLE_JSON = `{
  "app": { "name": "orders-api", "port": 8080, "debug": false },
  "features": ["invoices", "gst-reports"],
  "currency": "INR"
}`;

/** YAML and JSON converter that works in both directions, with a swap button to send the result back as input. */
const YamlToJson = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<Direction>("yaml-to-json");
  const [jsonIndent, setJsonIndent] = useState<JsonIndent>("2");
  const [yamlIndent, setYamlIndent] = useState<"2" | "4">("2");
  const toJson = direction === "yaml-to-json";

  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      logic && text.trim()
        ? toJson
          ? logic.yamlToJson(text, jsonIndent)
          : logic.jsonToYaml(text, Number(yamlIndent) as 2 | 4)
        : null,
    [logic, text, toJson, jsonIndent, yamlIndent],
  );
  const output = result?.ok ? result.output : "";

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(toJson ? "json-to-yaml" : "yaml-to-json");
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
        {toJson ? (
          <InlineSelect
            label="Indent"
            value={jsonIndent}
            options={INDENT_OPTIONS}
            onChange={setJsonIndent}
          />
        ) : (
          <InlineSelect
            label="Indent"
            value={yamlIndent}
            options={YAML_INDENTS}
            onChange={setYamlIndent}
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
          label={toJson ? "YAML input" : "JSON input"}
          accept={
            toJson
              ? ".yaml,.yml,text/yaml,text/plain"
              : ".json,application/json,text/plain"
          }
          placeholder={
            toJson
              ? "Paste YAML here or drop a .yaml file"
              : "Paste JSON here or drop a .json file"
          }
          sample={toJson ? SAMPLE_YAML : SAMPLE_JSON}
        />
        <OutputPanel
          id="yaml-json-output"
          label={toJson ? "JSON output" : "YAML output"}
          value={output}
          filename={renameExtension(
            source.file?.name,
            toJson ? "json" : "yaml",
          )}
          mime={toJson ? "application/json" : "application/yaml"}
          placeholder={toJson ? "JSON appears here" : "YAML appears here"}
        />
      </div>

      <StatusLine
        error={result && !result.ok ? errorText(result.error) : undefined}
        success={
          result?.ok
            ? toJson && result.documents > 1
              ? `Valid YAML · ${result.documents} documents combined into one array`
              : toJson
                ? "Valid YAML"
                : "Valid JSON"
            : undefined
        }
      />
      <Notes notes={result?.ok ? result.notes : []} />
    </div>
  );
};

export default YamlToJson;
