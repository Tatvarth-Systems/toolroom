"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { errorText, Notes, OptionBar, StatusLine } from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { parseExactJson, repeatedNote, writeExact } from "../_table/exact-json";
import { formatCount } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { API_RESPONSE_JSON } from "../_table/samples";
import { useBrowserModule } from "../_table/use-browser-module";

/** Loads JSONPath Plus in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

type Show = "values" | "paths" | "pointers";

const EXAMPLES = [
  { expression: "$.data[*].customer.name", label: "Every customer's name" },
  { expression: "$..email", label: "Every email, at any depth" },
  { expression: "$.data[?(@.total > 1000)].id", label: "Orders over 1,000" },
  { expression: "$.data[?(@.paid == false)]", label: "Unpaid orders" },
  { expression: "$.data[*].items[*].sku", label: "Every SKU" },
  { expression: "$.data[?(@.coupon)].coupon", label: "Coupons used" },
  { expression: "$.data[-1:]", label: "Last order" },
  {
    expression: "$.data[?(@.customer.address.state == 'Goa')].customer.name",
    label: "Customers in Goa",
  },
];

/** JSONPath tester: runs a query against JSON live and lists every match with its path. */
const JsonPathTester = () => {
  const source = useDataSource();
  const [expression, setExpression] = useState("$.data[*].customer.name");
  const [show, setShow] = useState<Show>("values");
  const inputId = useId();

  const text = useDeferredValue(source.text);
  const query = useDeferredValue(expression);
  const parsed = useMemo(
    () => (text.trim() ? parseExactJson(text) : null),
    [text],
  );
  const logic = useBrowserModule(loadLogic);
  const result = useMemo(
    () => (logic && parsed?.ok ? logic.runQuery(parsed.value, query) : null),
    [logic, parsed, query],
  );

  const output = useMemo(() => {
    if (!result?.ok) return "";
    if (show === "values")
      return writeExact(
        result.matches.map((match) => match.value),
        2,
      );
    return result.matches
      .map((match) =>
        show === "paths" ? match.path : match.pointer || "(whole document)",
      )
      .join("\n");
  }, [result, show]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={inputId} className="text-sm font-medium text-muted">
          JSONPath expression
        </label>
        <Input
          id={inputId}
          value={expression}
          onChange={(event) => setExpression(event.target.value)}
          placeholder="$.data[*].id"
          className="h-11 font-mono text-[15px]"
          spellCheck={false}
          autoComplete="off"
        />
        <div
          className="flex flex-wrap gap-1.5"
          aria-label="Example expressions"
        >
          {EXAMPLES.map((example) => (
            <button
              key={example.expression}
              type="button"
              onClick={() => {
                setExpression(example.expression);
                if (!source.text) source.setText(API_RESPONSE_JSON);
              }}
              title={example.expression}
              className="rounded-md border border-border px-2 py-1 text-xs text-muted hover:border-border-strong hover:text-foreground"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      {parsed && !parsed.ok && <StatusLine error={errorText(parsed.error)} />}
      {parsed?.ok && <Notes notes={repeatedNote(parsed.repeated)} />}
      {result && !result.ok && <StatusLine error={result.error} />}
      {result?.ok && (
        <StatusLine
          success={`${formatCount(result.total)} ${result.total === 1 ? "match" : "matches"}${result.total > result.matches.length ? `, first ${formatCount(result.matches.length)} shown` : ""}${result.rewritten ? ` · read as ${result.expression}` : ""}`}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="JSON"
          accept=".json,application/json,text/plain"
          placeholder="Paste JSON here or drop a file. Press Sample to try an API response."
          sample={API_RESPONSE_JSON}
        />
        <OutputPanel
          id="jsonpath-output"
          label="Result"
          value={output}
          filename={
            show === "values" ? "jsonpath-result.json" : "jsonpath-paths.txt"
          }
          mime={show === "values" ? "application/json" : "text/plain"}
          placeholder="Matches appear here"
          controls={
            <SegmentedControl
              label="Show"
              value={show}
              options={[
                { value: "values", label: "Values" },
                { value: "paths", label: "Paths" },
                { value: "pointers", label: "Pointers" },
              ]}
              onChange={setShow}
            />
          }
        />
      </div>

      <OptionBar>
        <p className="text-sm text-muted">
          Filters use JavaScript-style comparisons inside{" "}
          <code className="font-mono">[?( )]</code>, such as{" "}
          <code className="font-mono">@.total &gt; 100 &amp;&amp; @.paid</code>.
          They run in a restricted engine that can only read your data.
        </p>
      </OptionBar>
    </div>
  );
};

export default JsonPathTester;
