"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { success } from "../_kit/result";
import { escapeString, unescapeString, type EscapeFormat } from "./logic";

const DIRECTIONS = [
  { value: "escape", label: "Escape" },
  { value: "unescape", label: "Unescape" },
] as const;

const FORMATS = [
  { value: "json", label: "JSON" },
  { value: "javascript", label: "JavaScript / TypeScript" },
  { value: "python", label: "Python" },
  { value: "sql", label: "SQL (standard)" },
  { value: "mysql", label: "MySQL / MariaDB" },
  { value: "regex", label: "Regular expression" },
  { value: "bash", label: "Bash / sh" },
  { value: "powershell", label: "PowerShell" },
  { value: "csv", label: "CSV cell" },
] as const satisfies readonly { value: EscapeFormat; label: string }[];

const SAMPLE = `She said "it's in C:\\temp\\new" and left.
Price: $5.00 (approx.)`;

/** String escaper and unescaper for nine languages and formats, with an optional pair of quotes. */
const StringEscaper = () => {
  const source = useDataSource();
  const [direction, setDirection] = useState<"escape" | "unescape">("escape");
  const [format, setFormat] = useState<EscapeFormat>("json");
  const [quoted, setQuoted] = useState(true);
  const escaping = direction === "escape";

  const text = useDeferredValue(source.text);
  const result = useMemo(() => {
    if (!text) return null;
    return escaping
      ? success(escapeString(text, format, quoted))
      : unescapeString(text, format);
  }, [text, escaping, format, quoted]);
  const output = result?.ok ? result.value : "";

  /** Flips the direction and uses the current result as the new input. */
  const swap = () => {
    setDirection(escaping ? "unescape" : "escape");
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
          label="For"
          value={format}
          options={FORMATS}
          onChange={setFormat}
        />
        {escaping && format !== "regex" && (
          <Checkbox
            label={format === "csv" ? "Always add quotes" : "Add quotes"}
            checked={quoted}
            onChange={(event) => setQuoted(event.target.checked)}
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
          label={escaping ? "Plain text" : "Escaped string"}
          accept="text/*,.txt,.json,.sql,.js,.py,.sh"
          placeholder={
            escaping
              ? "Paste the text to escape"
              : "Paste the escaped string, with or without its quotes"
          }
          sample={escaping ? SAMPLE : escapeString(SAMPLE, format, true)}
        />
        <OutputPanel
          id="escape-output"
          label={escaping ? "Escaped string" : "Plain text"}
          value={output}
          filename={escaping ? "escaped.txt" : "unescaped.txt"}
          mime="text/plain"
          placeholder="The result appears here"
        />
      </div>

      <StatusLine error={result && !result.ok ? result.error : undefined} />
    </div>
  );
};

export default StringEscaper;
