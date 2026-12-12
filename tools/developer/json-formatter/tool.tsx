"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Download,
  Eraser,
  FileJson,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  byteSize,
  formatBytes,
  formatJson,
  lineColumnToOffset,
  minifyJson,
  type Indent,
} from "./logic";

type Mode = "format" | "minify";

const SAMPLE = `{"name":"ToolRoom","free":true,"tools":[{"slug":"word-counter","category":"text"},{"slug":"json-formatter","category":"developer"}],"privacy":{"uploads":0,"tracking":null}}`;

const MODES = [
  { value: "format", label: "Format" },
  { value: "minify", label: "Minify" },
] as const;

/** Saves text as a .json file using a temporary in-memory link. */
const downloadJson = (text: string) => {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "formatted.json";
  link.click();
  URL.revokeObjectURL(url);
};

/** JSON formatter UI: live validation, pretty-print or minify, and copy/download of the result. */
const JsonFormatter = () => {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<Mode>("format");
  const [indent, setIndent] = useState<Indent>("2");
  const [sortKeys, setSortKeys] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Large payloads stay responsive: parsing trails typing by a frame.
  const deferredInput = useDeferredValue(input);
  const result = useMemo(
    () =>
      mode === "format"
        ? formatJson(deferredInput, { indent, sortKeys })
        : minifyJson(deferredInput, { sortKeys }),
    [deferredInput, mode, indent, sortKeys],
  );
  const output = result.ok ? result.output : "";
  const empty = !deferredInput.trim();

  /** Moves the cursor in the input to the reported error position. */
  const goToError = () => {
    const textarea = inputRef.current;
    if (!textarea || result.ok || !result.error.line) return;
    const offset = lineColumnToOffset(
      input,
      result.error.line,
      result.error.column ?? 1,
    );
    textarea.focus();
    textarea.setSelectionRange(offset, Math.min(offset + 1, input.length));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Output style"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Indent</span>
          <Select
            value={indent}
            onChange={(event) => setIndent(event.target.value as Indent)}
            disabled={mode === "minify"}
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tabs</option>
          </Select>
        </label>
        <Checkbox
          label="Sort keys"
          checked={sortKeys}
          onChange={(event) => setSortKeys(event.target.checked)}
        />
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE)}>
            <FileJson aria-hidden="true" />
            Sample
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="json-input"
            className="block text-sm font-medium text-muted"
          >
            Input
          </label>
          <Textarea
            id="json-input"
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder='Paste JSON here, e.g. {"hello": "world"}'
            className="min-h-64 font-mono text-[13px] leading-5 lg:min-h-96"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-invalid={!empty && !result.ok}
            aria-describedby="json-status"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="json-output"
            className="block text-sm font-medium text-muted"
          >
            Output
          </label>
          <Textarea
            id="json-output"
            value={output}
            readOnly
            placeholder="Formatted JSON appears here"
            className="min-h-64 bg-surface-muted/50 font-mono text-[13px] leading-5 lg:min-h-96"
            spellCheck={false}
            wrap="off"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div id="json-status" role="status" className="min-h-8 text-sm">
          {!empty &&
            (result.ok ? (
              <span className="inline-flex items-center gap-1.5 text-success">
                <CircleCheck className="size-4" aria-hidden="true" />
                Valid JSON · {formatBytes(byteSize(deferredInput))} →{" "}
                {formatBytes(byteSize(output))}
              </span>
            ) : (
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-danger">
                <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {result.error.message}
                  {result.error.line &&
                    ` (line ${result.error.line}, column ${result.error.column})`}
                </span>
                {result.error.line && (
                  <Button variant="ghost" size="sm" onClick={goToError}>
                    Go to error
                  </Button>
                )}
              </span>
            ))}
        </div>
        <div className="flex gap-2">
          <CopyButton value={output} label="Copy output" />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadJson(output)}
            disabled={!output}
          >
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};

export default JsonFormatter;
