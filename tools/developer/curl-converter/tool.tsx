"use client";

import { useMemo, useState } from "react";

import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { CodeTool } from "../_kit/code-tool";
import { parseCurl } from "../_kit/curl";
import { listSecrets, TARGETS, writeCode, type Target } from "./logic";

const SAMPLE = `curl 'https://api.example.com/v1/orders?expand=items' \\
  -H 'Content-Type: application/json' \\
  -H 'Accept: application/json' \\
  -u 'demo:password' \\
  --data-raw '{"customer": "Asha Rao", "items": [{"sku": "TEA-250", "quantity": 2}], "gift": true}'`;

/** Turns a curl command into code for several languages. */
const CurlConverter = () => {
  const source = useDataSource();
  const [target, setTarget] = useState<Target>("fetch");
  const parsed = useMemo(
    () => (source.text.trim() ? parseCurl(source.text) : undefined),
    [source.text],
  );
  const result = useMemo(
    () => (parsed?.ok ? writeCode(parsed.value.request, target) : undefined),
    [parsed, target],
  );
  const notes = useMemo(() => {
    if (!parsed?.ok || !result) return [];
    const secrets = listSecrets(parsed.value.request);
    return [
      ...(secrets.length
        ? [
            `The code contains private values: ${secrets.join(", ")}. Move them to environment variables before you share or commit it.`,
          ]
        : []),
      ...parsed.value.notes,
      ...result.notes,
    ];
  }, [parsed, result]);
  const { label, extension } = TARGETS.find(({ value }) => value === target)!;

  return (
    <CodeTool
      source={source}
      options={
        <InlineSelect
          label="Convert to"
          value={target}
          options={TARGETS}
          onChange={setTarget}
        />
      }
      input={{
        label: "cURL command",
        accept: ".sh,.txt,text/plain",
        placeholder: "Paste a command that starts with curl",
        sample: SAMPLE,
      }}
      output={{
        label,
        value: result?.code ?? "",
        extension,
        mime: "text/plain",
        placeholder: "The code appears here",
        name: "request",
      }}
      error={parsed && !parsed.ok ? { message: parsed.error } : undefined}
      success={
        parsed?.ok
          ? `${parsed.value.request.method} request to ${/^[a-z]+:\/\/([^/?#]*)/i.exec(parsed.value.request.url)?.[1] ?? "the address"}`
          : undefined
      }
      notes={notes}
    />
  );
};

export default CurlConverter;
