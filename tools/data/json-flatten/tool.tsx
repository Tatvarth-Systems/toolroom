"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  errorText,
  INDENT_OPTIONS,
  InlineSelect,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { parseExactJson, repeatedNote, writeExact } from "../_table/exact-json";
import { formatCount, type JsonIndent } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { API_RESPONSE_JSON } from "../_table/samples";
import { flattenJson, unflattenJson, type ArrayStyle } from "./logic";

type Direction = "flatten" | "unflatten";

const SEPARATOR_OPTIONS = [
  { value: ".", label: "Dot (a.b)" },
  { value: "_", label: "Underscore (a_b)" },
  { value: "__", label: "Double underscore (a__b)" },
  { value: "/", label: "Slash (a/b)" },
  { value: ":", label: "Colon (a:b)" },
] as const;

type Separator = (typeof SEPARATOR_OPTIONS)[number]["value"];

/** JSON flattener: turns nested JSON into one level of path keys and back again. */
const JsonFlatten = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<Direction>("flatten");
  const [separator, setSeparator] = useState<Separator>(".");
  const [arrays, setArrays] = useState<ArrayStyle>("separator");
  const [keepEmpty, setKeepEmpty] = useState(true);
  const [eachItem, setEachItem] = useState(true);
  const [numbersMakeLists, setNumbersMakeLists] = useState(true);
  const [indent, setIndent] = useState<JsonIndent>("2");

  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseExactJson(text) : null),
    [text],
  );
  const topLevelList = parsed?.ok && Array.isArray(parsed.value);
  const result = useMemo(() => {
    if (!parsed?.ok) return null;
    return direction === "flatten"
      ? flattenJson(parsed.value, { separator, arrays, keepEmpty, eachItem })
      : unflattenJson(parsed.value, { separator, numbersMakeLists, eachItem });
  }, [
    parsed,
    direction,
    separator,
    arrays,
    keepEmpty,
    eachItem,
    numbersMakeLists,
  ]);
  const output = useMemo(
    () =>
      result && "value" in result
        ? writeExact(
            result.value,
            indent === "none"
              ? undefined
              : indent === "tab"
                ? "\t"
                : Number(indent),
          )
        : "",
    [result, indent],
  );

  /** Moves the result into the input and flips the direction, for a round trip. */
  const reverse = () => {
    source.setText(output);
    setDirection(direction === "flatten" ? "unflatten" : "flatten");
  };

  /** Writes the success line for the result. */
  const summary = () => {
    if (!result || !("value" in result)) return undefined;
    if (direction === "unflatten")
      return `Rebuilt nested JSON from ${formatCount(result.keys)} ${Array.isArray(result.value) ? "items" : "keys"}`;
    return `${formatCount(result.keys)} flat ${result.keys === 1 ? "key" : "keys"}${Array.isArray(result.value) ? ` across ${formatCount(result.value.length)} items` : ""}`;
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Direction"
          value={direction}
          options={[
            { value: "flatten", label: "Flatten" },
            { value: "unflatten", label: "Unflatten" },
          ]}
          onChange={setDirection}
        />
        <InlineSelect
          label="Separator"
          value={separator}
          options={SEPARATOR_OPTIONS}
          onChange={setSeparator}
        />
        {direction === "flatten" ? (
          <>
            <InlineSelect
              label="List positions"
              value={arrays}
              options={[
                {
                  value: "separator",
                  label: `items${separator}0${separator}name`,
                },
                { value: "brackets", label: `items[0]${separator}name` },
              ]}
              onChange={setArrays}
            />
            <Checkbox
              label="Keep empty {} and []"
              checked={keepEmpty}
              onChange={(event) => setKeepEmpty(event.target.checked)}
            />
          </>
        ) : (
          <Checkbox
            label="Numbers make lists"
            checked={numbersMakeLists}
            onChange={(event) => setNumbersMakeLists(event.target.checked)}
          />
        )}
        {topLevelList && (
          <Checkbox
            label={
              direction === "flatten"
                ? "Flatten each list item"
                : "Unflatten each list item"
            }
            checked={eachItem}
            onChange={(event) => setEachItem(event.target.checked)}
          />
        )}
        <InlineSelect
          label="Indent"
          value={indent}
          options={INDENT_OPTIONS}
          onChange={setIndent}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label={direction === "flatten" ? "Nested JSON" : "Flat JSON"}
          accept=".json,application/json,text/plain"
          placeholder={
            direction === "flatten"
              ? 'Paste nested JSON, e.g.\n{"customer": {"address": {"city": "Pune"}}}'
              : 'Paste flat JSON, e.g.\n{"customer.address.city": "Pune"}'
          }
          sample={API_RESPONSE_JSON}
        />
        <OutputPanel
          id="json-flatten-output"
          label={direction === "flatten" ? "Flat JSON" : "Nested JSON"}
          value={output}
          filename={`${(source.file?.name ?? "data").replace(/\.[^.]+$/, "")}-${direction === "flatten" ? "flat" : "nested"}.json`}
          mime="application/json"
          placeholder="The result appears here"
          controls={
            output && (
              <Button variant="ghost" size="sm" onClick={reverse}>
                <ArrowUpDown aria-hidden="true" />
                {direction === "flatten" ? "Unflatten this" : "Flatten this"}
              </Button>
            )
          }
        />
      </div>

      {parsed && !parsed.ok && <StatusLine error={errorText(parsed.error)} />}
      {result && "error" in result && <StatusLine error={result.error} />}
      {result && "value" in result && (
        <>
          <StatusLine success={summary()} />
          {[
            ...repeatedNote(parsed?.ok ? parsed.repeated : []),
            ...result.warnings,
          ].map((warning) => (
            <p key={warning} className="text-sm text-warning">
              {warning}
            </p>
          ))}
        </>
      )}
    </div>
  );
};

export default JsonFlatten;
