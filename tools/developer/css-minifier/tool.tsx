"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { describeSavings, type CodeResult } from "../_kit/code-result";
import { CodeTool } from "../_kit/code-tool";
import { INDENTS, type Indent } from "../_kit/indent";
import { useAsyncValue } from "../_kit/use-async-value";
import { byteSize, formatBytes } from "../json-formatter/logic";
import { minifyCss } from "./logic";

/** Loads the beautifier in the browser only, so the server bundle never carries it. */
const loadBeautify = () => (import.meta.env.SSR ? null : import("./beautify"));

const MODES = [
  { value: "minify", label: "Minify" },
  { value: "beautify", label: "Beautify" },
] as const;

const SAMPLE = `/*! Shop theme, MIT licence */

/* Colours */
:root {
  --brand: #ff6600;
}

.card,
.panel {
  padding: 16px 0.5rem;
  background-color: #ffffff;
  width: calc(100% - 2rem);
}

.card > h2:hover {
  color: var(--brand);
}

@media (min-width: 640px) {
  .card { padding: 24px; }
}
`;

/** Returns the size of a text after gzip, the way most servers send it. */
const gzipSize = async (text: string): Promise<number> => {
  const stream = new Blob([text])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return (await new Response(stream).arrayBuffer()).byteLength;
};

/** CSS minifier and beautifier that shows the size before and after, with gzip. */
const CssMinifier = () => {
  const source = useDataSource();
  const [mode, setMode] = useState<"minify" | "beautify">("minify");
  const [keepLicences, setKeepLicences] = useState(true);
  const [indent, setIndent] = useState<Indent>("2");

  const beautify = useBrowserModule(loadBeautify);
  const text = useDeferredValue(source.text);
  const result = useMemo((): CodeResult<string> | undefined => {
    if (!text.trim()) return undefined;
    if (mode === "minify") return minifyCss(text, keepLicences);
    return beautify
      ? { ok: true, value: beautify.beautifyCss(text, indent) }
      : undefined;
  }, [text, mode, keepLicences, beautify, indent]);
  const output = result?.ok ? result.value : "";
  const minified = mode === "minify" ? output : "";

  const gzipTask = useMemo(
    () => (minified ? () => gzipSize(minified) : null),
    [minified],
  );
  const gzipped = useAsyncValue(gzipTask);

  return (
    <CodeTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Mode"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {mode === "minify" ? (
            <Checkbox
              label="Keep licence comments (/*! … */)"
              checked={keepLicences}
              onChange={(event) => setKeepLicences(event.target.checked)}
            />
          ) : (
            <InlineSelect
              label="Indent"
              value={indent}
              options={INDENTS}
              onChange={setIndent}
            />
          )}
        </>
      }
      input={{
        label: "CSS input",
        accept: ".css,text/css",
        placeholder: "Paste CSS here or drop a .css file",
        sample: SAMPLE,
      }}
      output={{
        label: mode === "minify" ? "Minified CSS" : "Formatted CSS",
        value: output,
        extension: mode === "minify" ? "min.css" : "css",
        mime: "text/css",
        placeholder: "The result appears here",
        name: "styles",
      }}
      error={result && !result.ok ? result.error : undefined}
      success={
        minified
          ? `${describeSavings(byteSize(text), byteSize(minified))}${
              gzipped ? ` · ${formatBytes(gzipped)} with gzip` : ""
            }`
          : undefined
      }
    />
  );
};

export default CssMinifier;
