"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { TextField } from "@/components/ui/text-field";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { CodeTool } from "../_kit/code-tool";
import { parseJson } from "../json-formatter/logic";
import { generateCode, type CodeTarget } from "./logic";

const TARGETS = [
  { value: "interface", label: "TypeScript interfaces" },
  { value: "type", label: "TypeScript types" },
  { value: "zod", label: "Zod schema" },
  { value: "go", label: "Go structs" },
] as const satisfies readonly { value: CodeTarget; label: string }[];

const SAMPLE = `{
  "order_id": 1042,
  "paid": true,
  "customer": { "name": "Asha", "email": "asha@example.com", "phone": null },
  "items": [
    { "sku": "TEA-250", "price": 249.5, "qty": 2 },
    { "sku": "CUP-01", "price": 99, "qty": 6, "gift_note": "Happy Diwali" }
  ]
}`;

/** Turns a JSON sample into TypeScript, Zod or Go types. */
const JsonToTypescript = () => {
  const source = useDataSource();
  const [target, setTarget] = useState<CodeTarget>("interface");
  const [rootName, setRootName] = useState("Root");

  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseJson(text) : undefined),
    [text],
  );
  const output = useMemo(
    () => (parsed?.ok ? generateCode(parsed.value, { target, rootName }) : ""),
    [parsed, target, rootName],
  );
  const go = target === "go";

  return (
    <CodeTool
      source={source}
      options={
        <>
          <InlineSelect
            label="Create"
            value={target}
            options={TARGETS}
            onChange={setTarget}
          />
          <TextField
            label="Name of the main type"
            value={rootName}
            onChange={setRootName}
            placeholder="Root"
            spellCheck={false}
            autoCapitalize="off"
          />
        </>
      }
      input={{
        label: "JSON sample",
        accept: ".json,application/json,text/plain",
        placeholder: "Paste an API response or drop a .json file",
        sample: SAMPLE,
      }}
      output={{
        label: go ? "Go" : "TypeScript",
        value: output,
        extension: go ? "go" : "ts",
        mime: "text/plain",
        placeholder: "The types appear here",
        name: "types",
      }}
      error={parsed && !parsed.ok ? parsed.error : undefined}
    />
  );
};

export default JsonToTypescript;
