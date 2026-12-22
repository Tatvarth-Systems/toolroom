"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import { NoteList } from "../_kit/note-list";
import { explainRegex } from "./explain";
import { PATTERNS } from "./patterns";
import {
  MAX_MATCHES,
  type RegexMatch,
  type RegexReport,
  type RegexTask,
} from "./run";
import { useRegex } from "./use-regex";

const MODES = [
  { value: "match", label: "Match" },
  { value: "replace", label: "Replace" },
  { value: "split", label: "Split" },
] as const satisfies readonly { value: RegexTask["mode"]; label: string }[];

const FLAGS = [
  { flag: "g", label: "All matches (g)" },
  { flag: "i", label: "Ignore case (i)" },
  { flag: "m", label: "^ and $ per line (m)" },
  { flag: "s", label: ". matches line breaks (s)" },
  { flag: "u", label: "Unicode (u)" },
] as const;

const SAVED = [
  { value: "", label: "Choose…" },
  ...PATTERNS.map(({ name }) => ({ value: name, label: name })),
];
/** Characters of the text shown with highlights. */
const PREVIEW_LENGTH = 20_000;
const TABLE_ROWS = 100;

/** Shows the test text with every match highlighted. */
const Highlighted = ({
  text,
  matches,
}: {
  text: string;
  matches: readonly RegexMatch[];
}) => {
  const parts: ReactNode[] = [];
  let at = 0;
  for (const [index, { start, end }] of matches.entries()) {
    if (start >= PREVIEW_LENGTH) break;
    if (start > at) parts.push(text.slice(at, start));
    parts.push(
      <mark
        key={index}
        className={`rounded-sm text-foreground ${index % 2 ? "bg-accent/30" : "bg-accent/15"} ${start === end ? "border-l-2 border-accent" : ""}`}
      >
        {text.slice(start, Math.min(end, PREVIEW_LENGTH))}
      </mark>,
    );
    at = end;
  }
  if (at < PREVIEW_LENGTH) parts.push(text.slice(at, PREVIEW_LENGTH));
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted">Matches in the text</p>
      <pre className="max-h-80 overflow-auto rounded-md border border-border bg-surface-muted/50 p-3 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap">
        {parts}
      </pre>
      {text.length > PREVIEW_LENGTH && (
        <p className="text-xs text-muted">
          Showing the first {formatCount(PREVIEW_LENGTH)} characters.
        </p>
      )}
    </div>
  );
};

/** Lists matches with their position and groups. */
const MatchTable = ({ matches }: { matches: readonly RegexMatch[] }) => (
  <div className="max-h-96 overflow-auto rounded-lg border border-border">
    <table className="w-full text-left text-sm">
      <thead className="sticky top-0 bg-surface-muted text-muted">
        <tr>
          <th className="px-3 py-2 font-medium">#</th>
          <th className="px-3 py-2 font-medium">Match</th>
          <th className="px-3 py-2 font-medium">Position</th>
          {matches[0].groups.map(({ name }, index) => (
            <th key={index} className="px-3 py-2 font-medium">
              {name ?? `Group ${index + 1}`}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-border font-mono text-[13px]">
        {matches.slice(0, TABLE_ROWS).map((match, index) => (
          <tr key={index} className="align-top">
            <td className="px-3 py-2 text-muted">{index + 1}</td>
            <td className="px-3 py-2 break-all">
              {match.text || <span className="text-muted">(empty)</span>}
            </td>
            <td className="px-3 py-2 whitespace-nowrap text-muted">
              {match.start}–{match.end}
            </td>
            {match.groups.map(({ value }, group) => (
              <td key={group} className="px-3 py-2 break-all">
                {value ?? <span className="text-muted">(no match)</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Sums up a finished run in one sentence. */
const describeReport = ({ matches, more }: RegexReport): string => {
  if (!matches.length) return "No match";
  if (more) return `More than ${formatCount(MAX_MATCHES)} matches`;
  return `${formatCount(matches.length)} ${matches.length === 1 ? "match" : "matches"}`;
};

/** Regular expression tester with live matches, replace, split and an explanation of the pattern. */
const RegexTester = () => {
  const source = useDataSource();
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [mode, setMode] = useState<RegexTask["mode"]>("match");
  const [replacement, setReplacement] = useState("");
  const [saved, setSaved] = useState("");

  const text = useDeferredValue(source.text);
  const error = useMemo(() => {
    try {
      new RegExp(pattern, flags);
      return "";
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      // Browsers repeat the whole pattern before the useful part.
      return `This pattern isn't valid: ${message.split(": ").at(-1)}`;
    }
  }, [pattern, flags]);
  const task = useMemo(
    () =>
      pattern && !error && text
        ? { pattern, flags, text, mode, replacement }
        : null,
    [pattern, error, flags, text, mode, replacement],
  );
  const outcome = useRegex(task);
  const report = outcome?.state === "done" ? outcome.result : undefined;
  const explanation = useMemo(
    () => (pattern && !error ? explainRegex(pattern, flags) : undefined),
    [pattern, flags, error],
  );
  const note = PATTERNS.find(
    (item) => item.name === saved && item.pattern === pattern,
  )?.note;

  /** Fills in a saved pattern together with its example text. */
  const applySaved = (name: string) => {
    setSaved(name);
    const found = PATTERNS.find((item) => item.name === name);
    if (!found) return;
    setPattern(found.pattern);
    setFlags(found.flags);
    source.setText(found.text);
  };

  return (
    <div className="space-y-5">
      <OptionBar>
        <SegmentedControl
          label="Mode"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        <InlineSelect
          label="Start from"
          value={saved}
          options={SAVED}
          onChange={applySaved}
        />
        <CopyButton
          value={pattern && !error ? new RegExp(pattern, flags).toString() : ""}
          label="Copy as JavaScript"
          className="ml-auto"
        />
      </OptionBar>

      <div className="space-y-3">
        <TextField
          label="Regular expression"
          value={pattern}
          onChange={setPattern}
          placeholder={String.raw`e.g. \d{4}-\d{2}-\d{2}`}
          error={error || undefined}
          hint={note ?? "JavaScript syntax, without slashes around it"}
          spellCheck={false}
          autoCapitalize="off"
          className="[&_input]:font-mono"
        />
        <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
          <legend className="sr-only">Flags</legend>
          {FLAGS.map(({ flag, label }) => (
            <Checkbox
              key={flag}
              label={label}
              checked={flags.includes(flag)}
              onChange={(event) =>
                setFlags((current) =>
                  event.target.checked
                    ? current + flag
                    : current.replace(flag, ""),
                )
              }
            />
          ))}
        </fieldset>
        {mode === "replace" && (
          <TextField
            label="Replace with"
            value={replacement}
            onChange={setReplacement}
            placeholder="Leave empty to delete the matches"
            hint={String.raw`$1 is the first group, $<name> a named one, $& the whole match, \n a line break`}
            spellCheck={false}
            autoCapitalize="off"
            className="[&_input]:font-mono"
          />
        )}
      </div>

      <DataInput
        source={source}
        label="Test text"
        accept="text/*,.txt,.log,.csv,.json"
        placeholder="Type or paste the text to search"
        compact
      />

      <div role="status" className="min-h-6 text-sm">
        {report && <p className="font-medium">{describeReport(report)}</p>}
        {outcome?.state === "timeout" && (
          <p className="text-danger">
            Stopped after 1.5 seconds. This pattern tries far too many
            combinations on this text, and would freeze a program too. Look for
            a repeat inside a repeat.
          </p>
        )}
        {outcome?.state === "failed" && (
          <p className="text-danger">
            The pattern couldn&apos;t be run. Reload the page and try again.
          </p>
        )}
      </div>

      {report && (
        <>
          <Highlighted text={text} matches={report.matches} />
          {report.replaced !== undefined && (
            <OutputPanel
              id="regex-output"
              label="After replacing"
              value={report.replaced}
              filename="replaced.txt"
              mime="text/plain"
              placeholder="Nothing is left"
            />
          )}
          {report.pieces && (
            <OutputPanel
              id="regex-output"
              label="Pieces, as JSON"
              value={JSON.stringify(report.pieces, null, 2)}
              filename="pieces.json"
              mime="application/json"
              placeholder=""
            />
          )}
          {report.matches.length > 0 && <MatchTable matches={report.matches} />}
          {report.matches.length > TABLE_ROWS && (
            <p className="text-xs text-muted">
              The table shows the first {TABLE_ROWS}.
            </p>
          )}
        </>
      )}

      {explanation && explanation.parts.length > 0 && (
        <section
          className="space-y-3 border-t border-border pt-5"
          aria-labelledby="explanation"
        >
          <h3 id="explanation" className="font-display text-lg font-semibold">
            What the pattern means
          </h3>
          <NoteList notes={explanation.warnings} />
          <ul className="space-y-1.5 text-sm">
            {explanation.parts.map((part, index) => (
              <li
                key={index}
                className="flex flex-wrap items-baseline gap-x-3"
                style={{ paddingLeft: `${Math.min(part.depth, 6) * 1.25}rem` }}
              >
                <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[13px] break-all">
                  {part.text}
                </code>
                <span className="text-muted">{part.meaning}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default RegexTester;
