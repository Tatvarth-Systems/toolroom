"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import {
  errorText,
  InlineSelect,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { parseExactJson, writeExact } from "../_table/exact-json";
import { formatCount } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { API_RESPONSE_JSON } from "../_table/samples";
import { generateSchema, type Draft } from "./logic";

const DRAFT_OPTIONS = [
  { value: "2020-12", label: "2020-12 (latest)" },
  { value: "07", label: "Draft 07" },
] as const satisfies readonly { value: Draft; label: string }[];

/** JSON Schema generator: infers a schema from sample JSON, merging what every sample has in common. */
const JsonSchemaGenerator = () => {
  const source = useDataSource();
  const [draft, setDraft] = useState<Draft>("2020-12");
  const [title, setTitle] = useState("");
  const [required, setRequired] = useState(true);
  const [formats, setFormats] = useState(true);
  const [strict, setStrict] = useState(false);
  const [examples, setExamples] = useState(false);
  const [itemsAsSamples, setItemsAsSamples] = useState(false);

  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseExactJson(text) : null),
    [text],
  );
  const topLevelList =
    parsed?.ok && Array.isArray(parsed.value) ? parsed.value : null;
  const output = useMemo(
    () =>
      parsed?.ok
        ? writeExact(
            generateSchema(parsed.value, {
              draft,
              title,
              required,
              formats,
              strict,
              examples,
              itemsAsSamples,
            }),
            2,
          )
        : "",
    [parsed, draft, title, required, formats, strict, examples, itemsAsSamples],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Draft"
          value={draft}
          options={DRAFT_OPTIONS}
          onChange={setDraft}
        />
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Title</span>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Optional"
            className="h-9 w-40"
          />
        </label>
        <Checkbox
          label="Required fields"
          checked={required}
          onChange={(event) => setRequired(event.target.checked)}
        />
        <Checkbox
          label="Detect formats"
          checked={formats}
          onChange={(event) => setFormats(event.target.checked)}
        />
        <Checkbox
          label="No extra keys"
          checked={strict}
          onChange={(event) => setStrict(event.target.checked)}
        />
        <Checkbox
          label="Add examples"
          checked={examples}
          onChange={(event) => setExamples(event.target.checked)}
        />
        {topLevelList && (
          <Checkbox
            label="Each list item is a sample"
            checked={itemsAsSamples}
            onChange={(event) => setItemsAsSamples(event.target.checked)}
          />
        )}
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="Sample JSON"
          accept=".json,application/json,text/plain"
          placeholder={
            'Paste one or more sample records, e.g.\n[{"id": 1, "email": "asha@example.com"}]'
          }
          sample={API_RESPONSE_JSON}
        />
        <OutputPanel
          id="json-schema-output"
          label="JSON Schema"
          value={output}
          filename={`${(source.file?.name ?? "data").replace(/\.[^.]+$/, "")}.schema.json`}
          mime="application/schema+json"
          placeholder="The schema appears here"
        />
      </div>

      {parsed && !parsed.ok && <StatusLine error={errorText(parsed.error)} />}
      {parsed?.ok && (
        <StatusLine
          success={
            topLevelList && itemsAsSamples
              ? `Schema for one item, merged from ${formatCount(topLevelList.length)} samples`
              : topLevelList
                ? `Schema for a list of ${formatCount(topLevelList.length)} items`
                : "Schema generated"
          }
        />
      )}
    </div>
  );
};

export default JsonSchemaGenerator;
