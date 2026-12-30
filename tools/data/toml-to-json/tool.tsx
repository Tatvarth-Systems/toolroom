"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { INDENT_OPTIONS, InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import type { JsonIndent } from "@/tools/data/_table/format";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";
import { CodeTool } from "@/tools/developer/_kit/code-tool";

/** Loads the TOML library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const DIRECTIONS = [
  { value: "toml-to-json", label: "TOML → JSON" },
  { value: "json-to-toml", label: "JSON → TOML" },
] as const;

const SAMPLE_TOML = `# A small service
title = "orders-api"
released = 2026-01-31

[server]
host = "0.0.0.0"
port = 8080
features = ["invoices", "gst-reports"]

[[database]]
name = "main"
pool = 10

[[database]]
name = "reports"
pool = 2
`;

const SAMPLE_JSON = `{
  "title": "orders-api",
  "server": { "host": "0.0.0.0", "port": 8080 },
  "database": [{ "name": "main", "pool": 10 }, { "name": "reports", "pool": 2 }]
}`;

/** TOML and JSON converter for both directions, with a swap button. */
const TomlToJson = () => {
  const source = useDataSource();
  const [direction, setDirection] =
    useState<(typeof DIRECTIONS)[number]["value"]>("toml-to-json");
  const [indent, setIndent] = useState<JsonIndent>("2");
  const toJson = direction === "toml-to-json";

  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      logic && text.trim()
        ? toJson
          ? logic.tomlToJson(text, indent)
          : logic.jsonToToml(text)
        : undefined,
    [logic, text, toJson, indent],
  );
  const output = result?.ok ? result.value.output : "";

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(toJson ? "json-to-toml" : "toml-to-json");
    source.setText(output);
  };

  return (
    <CodeTool
      source={source}
      options={
        <>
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
        </>
      }
      input={{
        label: toJson ? "TOML input" : "JSON input",
        accept: toJson
          ? ".toml,.lock,text/plain"
          : ".json,application/json,text/plain",
        placeholder: toJson
          ? "Paste TOML here or drop a .toml file"
          : "Paste JSON here or drop a .json file",
        sample: toJson ? SAMPLE_TOML : SAMPLE_JSON,
      }}
      output={{
        label: toJson ? "JSON output" : "TOML output",
        value: output,
        extension: toJson ? "json" : "toml",
        mime: toJson ? "application/json" : "application/toml",
        placeholder: "The result appears here",
        name: "config",
      }}
      error={result && !result.ok ? result.error : undefined}
      success={result?.ok ? (toJson ? "Valid TOML" : "Valid JSON") : undefined}
      notes={result?.ok ? result.value.notes : undefined}
    />
  );
};

export default TomlToJson;
