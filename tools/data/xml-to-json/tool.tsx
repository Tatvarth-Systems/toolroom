"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
import type { AttributePrefix, Direction } from "./logic";

/** Loads the XML parser in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const DIRECTIONS = [
  { value: "xml-to-json", label: "XML → JSON" },
  { value: "json-to-xml", label: "JSON → XML" },
] as const;

const PREFIXES = [
  { value: "@", label: "@id" },
  { value: "@_", label: "@_id" },
  { value: "_", label: "_id" },
  { value: "-", label: "-id" },
] as const satisfies readonly { value: AttributePrefix; label: string }[];

const XML_INDENTS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
  { value: "tab", label: "Tabs" },
] as const;

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<catalog updated="2026-12-01">
  <product sku="NB-01" inStock="true">
    <name>Ruled notebook</name>
    <price currency="INR">120</price>
    <hsn>4820</hsn>
  </product>
  <product sku="PN-07" inStock="false">
    <name>Gel pen, blue</name>
    <price currency="INR">25</price>
    <hsn>9608</hsn>
  </product>
</catalog>`;

const SAMPLE_JSON = `{
  "catalog": {
    "@updated": "2026-12-01",
    "product": [
      { "@sku": "NB-01", "name": "Ruled notebook", "price": 120 },
      { "@sku": "PN-07", "name": "Gel pen, blue", "price": 25 }
    ]
  }
}`;

/** XML and JSON converter in both directions, with control over attribute naming and the root element. */
const XmlToJson = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<Direction>("xml-to-json");
  const [attributePrefix, setAttributePrefix] = useState<AttributePrefix>("@");
  const [ignoreAttributes, setIgnoreAttributes] = useState(false);
  const [typed, setTyped] = useState(true);
  const [removeNamespaces, setRemoveNamespaces] = useState(false);
  const [jsonIndent, setJsonIndent] = useState<JsonIndent>("2");
  const [xmlIndent, setXmlIndent] = useState<"2" | "4" | "tab">("2");
  const [rootName, setRootName] = useState("root");
  const [declaration, setDeclaration] = useState(true);
  const toJson = direction === "xml-to-json";

  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const result = useMemo(() => {
    if (!logic || !text.trim()) return null;
    return toJson
      ? logic.xmlToJson(text, {
          attributePrefix,
          ignoreAttributes,
          typed,
          removeNamespaces,
          indent: jsonIndent,
        })
      : logic.jsonToXml(text, {
          attributePrefix,
          rootName,
          declaration,
          indent: xmlIndent,
        });
  }, [
    logic,
    text,
    toJson,
    attributePrefix,
    ignoreAttributes,
    typed,
    removeNamespaces,
    jsonIndent,
    rootName,
    declaration,
    xmlIndent,
  ]);
  const output = result?.ok ? result.output : "";

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(toJson ? "json-to-xml" : "xml-to-json");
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
        <InlineSelect
          label="Attributes as"
          value={attributePrefix}
          options={PREFIXES}
          onChange={setAttributePrefix}
        />
        {toJson ? (
          <>
            <InlineSelect
              label="Indent"
              value={jsonIndent}
              options={INDENT_OPTIONS}
              onChange={setJsonIndent}
            />
            <Checkbox
              label="Numbers and true / false"
              checked={typed}
              onChange={(event) => setTyped(event.target.checked)}
            />
            <Checkbox
              label="Leave out attributes"
              checked={ignoreAttributes}
              onChange={(event) => setIgnoreAttributes(event.target.checked)}
            />
            <Checkbox
              label="Drop namespace prefixes"
              checked={removeNamespaces}
              onChange={(event) => setRemoveNamespaces(event.target.checked)}
            />
          </>
        ) : (
          <>
            <InlineSelect
              label="Indent"
              value={xmlIndent}
              options={XML_INDENTS}
              onChange={setXmlIndent}
            />
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted">Root element</span>
              <Input
                value={rootName}
                onChange={(event) => setRootName(event.target.value)}
                className="h-9 w-32 font-mono"
                spellCheck={false}
              />
            </label>
            <Checkbox
              label="XML declaration"
              checked={declaration}
              onChange={(event) => setDeclaration(event.target.checked)}
            />
          </>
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
          label={toJson ? "XML input" : "JSON input"}
          accept={
            toJson
              ? ".xml,.rss,.atom,.svg,.kml,.gpx,text/xml,application/xml"
              : ".json,application/json,text/plain"
          }
          placeholder={
            toJson
              ? "Paste XML here or drop an .xml file"
              : "Paste JSON here or drop a .json file"
          }
          sample={toJson ? SAMPLE_XML : SAMPLE_JSON}
        />
        <OutputPanel
          id="xml-json-output"
          label={toJson ? "JSON output" : "XML output"}
          value={output}
          filename={renameExtension(source.file?.name, toJson ? "json" : "xml")}
          mime={toJson ? "application/json" : "application/xml"}
          placeholder={toJson ? "JSON appears here" : "XML appears here"}
        />
      </div>

      <StatusLine
        error={result && !result.ok ? errorText(result.error) : undefined}
        success={result?.ok ? (toJson ? "Valid XML" : "Valid JSON") : undefined}
      />
      <Notes notes={result?.ok ? result.notes : []} />
    </div>
  );
};

export default XmlToJson;
