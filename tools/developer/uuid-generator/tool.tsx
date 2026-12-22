"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { WholeNumberInput } from "../_kit/whole-number-input";
import {
  formatList,
  generateIds,
  inspectId,
  MAX_COUNT,
  type IdKind,
  type ListFormat,
} from "./logic";

const KINDS = [
  { value: "v4", label: "UUID v4 (random)" },
  { value: "v7", label: "UUID v7 (time-ordered)" },
  { value: "ulid", label: "ULID" },
  { value: "nanoid", label: "Nano ID" },
] as const satisfies readonly { value: IdKind; label: string }[];

const FORMATS = [
  { value: "lines", label: "One per line" },
  { value: "json", label: "JSON array" },
  { value: "sql", label: "Quoted for SQL" },
] as const satisfies readonly { value: ListFormat; label: string }[];

/** Box that says what kind of ID some text is, and when it was made. */
const Inspector = () => {
  const [id, setId] = useState("");
  const result = id.trim() && inspectId(id);
  return (
    <div className="space-y-3 border-t border-border pt-5">
      <TextField
        label="Check an ID you already have"
        value={id}
        onChange={setId}
        placeholder="Paste a UUID, ULID or MongoDB ObjectId"
        spellCheck={false}
        autoCapitalize="off"
        error={result && !result.ok ? result.error : undefined}
      />
      {result && result.ok && (
        <div role="status" className="text-sm">
          <p>
            <span className="font-medium">{result.value.name}.</span>{" "}
            <span className="text-muted">{result.value.detail}.</span>
          </p>
          {result.value.time !== undefined && (
            <p className="mt-1">
              Created{" "}
              <span className="font-medium">
                {new Date(result.value.time).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "long",
                })}
              </span>{" "}
              <span className="text-muted">
                ({new Date(result.value.time).toISOString()})
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

/** ID generator for UUID v4 and v7, ULID and Nano ID in bulk, with an inspector for existing IDs. */
const UuidGenerator = () => {
  const hydrated = useHydrated();
  const [kind, setKind] = useState<IdKind>("v4");
  const [count, setCount] = useState(5);
  const [length, setLength] = useState(21);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [format, setFormat] = useState<ListFormat>("lines");
  /** When the list was last made; changing it makes a new one. */
  const [round, setRound] = useState(() => Date.now());

  const ids = useMemo(
    () =>
      hydrated
        ? generateIds({ kind, count, uppercase, hyphens, length }, round)
        : [],
    [hydrated, kind, count, uppercase, hyphens, length, round],
  );
  const output = useMemo(
    () => (ids.length ? formatList(ids, format) : ""),
    [ids, format],
  );
  const isUuid = kind === "v4" || kind === "v7";

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Type"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
        <WholeNumberInput
          label="How many"
          value={count}
          min={1}
          max={MAX_COUNT}
          onChange={setCount}
        />
        {kind === "nanoid" && (
          <WholeNumberInput
            label="Length"
            value={length}
            min={4}
            max={64}
            onChange={setLength}
          />
        )}
        {isUuid && (
          <>
            <Checkbox
              label="Hyphens"
              checked={hyphens}
              onChange={(event) => setHyphens(event.target.checked)}
            />
            <Checkbox
              label="Capitals"
              checked={uppercase}
              onChange={(event) => setUppercase(event.target.checked)}
            />
          </>
        )}
        <Button
          size="sm"
          className="ml-auto"
          // Always later than the last round, even for two clicks in one millisecond.
          onClick={() => setRound((last) => Math.max(Date.now(), last + 1))}
        >
          <RefreshCw aria-hidden="true" />
          Generate
        </Button>
      </OptionBar>

      <OutputPanel
        id="uuid-output"
        label="IDs"
        value={output}
        filename={format === "json" ? "ids.json" : "ids.txt"}
        mime={format === "json" ? "application/json" : "text/plain"}
        placeholder="IDs appear here"
        controls={
          <InlineSelect
            label="As"
            value={format}
            options={FORMATS}
            onChange={setFormat}
          />
        }
      />

      <Inspector />
    </div>
  );
};

export default UuidGenerator;
