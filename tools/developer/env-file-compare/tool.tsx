"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { NoteList } from "../_kit/note-list";
import {
  compareEnv,
  maskValue,
  readEnv,
  writeExample,
  writeMissing,
  type Row,
  type Status,
} from "./logic";

const FIRST = `# Shop
APP_ENV=development
PORT=3000
DATABASE_URL=postgres://shop:local@localhost/shop
PAYMENT_SECRET=test-secret
MAIL_FROM="Shop <hello@shop.example>"
DEBUG=true`;
const SECOND = `# Shop
APP_ENV=production
PORT=3000
DATABASE_URL=postgres://shop:other@db.shop.example/shop
MAIL_FROM="Shop <hello@shop.example>"
CACHE_URL=redis://cache:6379`;

const LABELS: Record<Status, { text: string; tone: string }> = {
  "only-first": {
    text: "Missing in second",
    tone: "bg-danger-soft text-danger",
  },
  "only-second": {
    text: "Missing in first",
    tone: "bg-danger-soft text-danger",
  },
  different: { text: "Different", tone: "bg-warning-soft text-warning" },
  same: { text: "Same", tone: "bg-surface-muted text-muted" },
};
const OUTPUTS = [
  { value: "example-first", label: ".env.example (first)" },
  { value: "example-second", label: ".env.example (second)" },
  { value: "only-first", label: "Missing in second" },
  { value: "only-second", label: "Missing in first" },
] as const;

/** One value, hidden unless asked for. */
const Value = ({
  value,
  shown,
}: {
  value: string | undefined;
  shown: boolean;
}) => (
  <td className="px-3 py-2 align-top font-mono text-[13px] break-all">
    {value === undefined ? (
      <span className="text-muted">–</span>
    ) : shown ? (
      value || "(empty)"
    ) : (
      maskValue(value)
    )}
  </td>
);

/** Table of every setting in either file. */
const RowTable = ({
  rows,
  shown,
}: {
  rows: readonly Row[];
  shown: boolean;
}) => (
  <div className="relative overflow-x-auto rounded-lg border border-border">
    <table className="w-full min-w-xl text-left text-sm">
      <thead className="bg-surface-muted text-muted">
        <tr>
          {["Name", "Result", "First file", "Second file"].map((label) => (
            <th key={label} className="px-3 py-2 font-medium">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map(({ name, status, first, second }) => (
          <tr key={name}>
            <th
              scope="row"
              className="px-3 py-2 align-top font-mono text-[13px] font-medium break-all"
            >
              {name}
            </th>
            <td className="px-3 py-2 align-top whitespace-nowrap">
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${LABELS[status].tone}`}
              >
                {LABELS[status].text}
              </span>
            </td>
            <Value value={first} shown={shown} />
            <Value value={second} shown={shown} />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Compares two .env files and writes a version that can be shared. */
const EnvFileCompare = () => {
  const first = useDataSource();
  const second = useDataSource();
  const [shown, setShown] = useState(false);
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [output, setOutput] =
    useState<(typeof OUTPUTS)[number]["value"]>("example-first");
  const [keepHarmless, setKeepHarmless] = useState(false);

  const files = useMemo(
    () => [readEnv(first.text), readEnv(second.text)] as const,
    [first.text, second.text],
  );
  const both = Boolean(first.text.trim() && second.text.trim());
  const rows = useMemo(() => compareEnv(...files), [files]);
  const visible = onlyDifferences
    ? rows.filter(({ status }) => status !== "same")
    : rows;
  /** Counts the settings with one result. */
  const count = (status: Status) =>
    rows.filter((row) => row.status === status).length;
  const notes = files.flatMap((file, index) =>
    file.notes.map((note) => `${index ? "Second" : "First"} file. ${note}`),
  );
  const result =
    output === "example-first"
      ? writeExample(first.text, keepHarmless)
      : output === "example-second"
        ? writeExample(second.text, keepHarmless)
        : both
          ? writeMissing(rows, output)
          : "";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={first}
          label="First file"
          accept=""
          placeholder="Paste your .env, such as the local one"
          sample={FIRST}
          compact
        />
        <DataInput
          source={second}
          label="Second file"
          accept=""
          placeholder="Paste the other one, such as production"
          sample={SECOND}
          compact
        />
      </div>
      <NoteList notes={notes} />

      {both && (
        <section className="space-y-3" aria-label="Comparison">
          <p role="status" className="text-sm font-medium">
            {count("only-first")} missing in the second file,{" "}
            {count("only-second")} missing in the first, {count("different")}{" "}
            different, {count("same")} the same
          </p>
          <OptionBar>
            <Checkbox
              label="Show values"
              checked={shown}
              onChange={(event) => setShown(event.target.checked)}
            />
            <Checkbox
              label="Only differences"
              checked={onlyDifferences}
              onChange={(event) => setOnlyDifferences(event.target.checked)}
            />
          </OptionBar>
          {visible.length > 0 ? (
            <RowTable rows={visible} shown={shown} />
          ) : (
            <p className="text-sm text-success">
              Both files have the same settings.
            </p>
          )}
        </section>
      )}

      {(first.text.trim() || second.text.trim()) && (
        <section className="space-y-3" aria-label="Files without values">
          <OptionBar>
            <InlineSelect
              label="Write"
              value={output}
              options={OUTPUTS}
              onChange={setOutput}
            />
            {output.startsWith("example") && (
              <Checkbox
                label="Keep harmless values, such as true or 3000"
                checked={keepHarmless}
                onChange={(event) => setKeepHarmless(event.target.checked)}
              />
            )}
          </OptionBar>
          <OutputPanel
            id="env-output"
            label="Without private values"
            value={result}
            filename={
              output.startsWith("example") ? ".env.example" : "missing.env"
            }
            mime="application/octet-stream"
            placeholder="Nothing to write"
          />
        </section>
      )}
    </div>
  );
};

export default EnvFileCompare;
