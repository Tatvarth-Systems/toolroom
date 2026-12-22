"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { OutputPanel } from "@/tools/data/_table/output-panel";

import {
  cleanText,
  inspectText,
  listCharacters,
  type CleanOptions,
  type FindingKind,
  type Segment,
} from "./logic";

const KINDS: Record<FindingKind, { label: string; strong: boolean }> = {
  invisible: { label: "Invisible", strong: true },
  direction: { label: "Text direction", strong: true },
  control: { label: "Control", strong: true },
  lookalike: { label: "Look-alike", strong: true },
  damaged: { label: "Damaged", strong: true },
  space: { label: "Special space", strong: false },
  punctuation: { label: "Typographic", strong: false },
};

const OPTIONS = [
  { key: "invisible", label: "Remove invisible characters" },
  { key: "spaces", label: "Make all spaces ordinary" },
  { key: "punctuation", label: "Straighten quotes and dashes" },
  { key: "lookalikes", label: "Replace look-alike letters" },
  { key: "compose", label: "Join letters and accents (NFC)" },
] as const satisfies readonly { key: keyof CleanOptions; label: string }[];

const SAMPLE =
  "Total:\u00a0“₹1,200”\u200b – pay at p\u0430ypal.example\nconst\u200b total = 1200;\u202e // ok";
/** Parts of the marked text and rows of the table drawn at most. */
const MAX_SEGMENTS = 4000;
const TABLE_ROWS = 100;

/** Shows the text with every special character as a visible label. */
const MarkedText = ({ segments }: { segments: readonly Segment[] }) => (
  <pre className="max-h-80 overflow-auto rounded-md border border-border bg-surface-muted/50 p-3 font-mono text-[13px] leading-7 break-words whitespace-pre-wrap">
    {segments.slice(0, MAX_SEGMENTS).map(({ text, special }, index) =>
      special ? (
        <span
          key={index}
          title={`${special.name} (${special.code})`}
          className={cn(
            "mx-px rounded px-1 py-0.5 text-xs font-semibold",
            KINDS[special.kind].strong
              ? "bg-danger/15 text-danger"
              : "bg-warning-soft text-warning",
          )}
        >
          {special.label}
        </span>
      ) : (
        text
      ),
    )}
  </pre>
);

/** Finds invisible, look-alike and typographic characters, and cleans them. */
const UnicodeInspector = () => {
  const source = useDataSource();
  const [options, setOptions] = useState<CleanOptions>({
    invisible: true,
    spaces: true,
    punctuation: false,
    lookalikes: false,
    compose: false,
  });

  const text = useDeferredValue(source.text);
  const result = useMemo(() => (text ? inspectText(text) : undefined), [text]);
  const cleaned = useMemo(
    () => (result ? cleanText(result.segments, options) : ""),
    [result, options],
  );
  const characters = useMemo(() => listCharacters(text, TABLE_ROWS), [text]);
  const total =
    result?.findings.reduce((sum, finding) => sum + finding.count, 0) ?? 0;

  return (
    <div className="space-y-5">
      <DataInput
        source={source}
        label="Text to inspect"
        accept="text/*,.txt,.md,.json,.js,.ts,.py,.csv,.html,.css,.yaml,.yml"
        placeholder="Paste text or code that behaves strangely"
        sample={SAMPLE}
        compact
      />

      {result && (
        <>
          <p role="status" className="text-sm font-medium">
            {total ? (
              `${formatCount(total)} special ${total === 1 ? "character" : "characters"} found`
            ) : (
              <span className="text-success">
                No hidden, look-alike or typographic characters found
              </span>
            )}
          </p>
          {result.hidden && (
            <p className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
              <span className="font-medium">
                This text contains a hidden message:
              </span>{" "}
              <span className="break-all">{result.hidden}</span>
            </p>
          )}

          {total > 0 && (
            <>
              <MarkedText segments={result.segments} />
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-muted text-muted">
                    <tr>
                      <th className="px-3 py-2 font-medium">Character</th>
                      <th className="px-3 py-2 font-medium">Kind</th>
                      <th className="px-3 py-2 font-medium">Count</th>
                      <th className="px-3 py-2 font-medium">First seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {result.findings.map((finding) => (
                      <tr key={finding.char}>
                        <td className="px-3 py-2">
                          {finding.name}{" "}
                          <span className="font-mono text-xs whitespace-nowrap text-muted">
                            {finding.code}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <Badge
                            tone={
                              KINDS[finding.kind].strong ? "warning" : "neutral"
                            }
                          >
                            {KINDS[finding.kind].label}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          {formatCount(finding.count)}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-muted">
                          {finding.places
                            .map(({ line, column }) => `${line}:${column}`)
                            .join(", ")}
                          {finding.count > finding.places.length && " …"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <fieldset className="flex flex-wrap gap-x-5 gap-y-2">
            <legend className="mb-2 text-sm font-medium text-muted">
              Clean the text
            </legend>
            {OPTIONS.map(({ key, label }) => (
              <Checkbox
                key={key}
                label={label}
                checked={options[key]}
                onChange={(event) => {
                  const { checked } = event.target;
                  setOptions((current) => ({ ...current, [key]: checked }));
                }}
              />
            ))}
          </fieldset>
          <OutputPanel
            id="clean-output"
            label={
              cleaned === text ? "Clean text (nothing to change)" : "Clean text"
            }
            value={cleaned}
            filename={source.file?.name ?? "clean.txt"}
            mime="text/plain"
            placeholder="Nothing is left"
          />

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat
              label="Characters you see"
              value={formatCount(result.sizes.characters)}
            />
            <Stat
              label="Code points"
              value={formatCount(result.sizes.codePoints)}
            />
            <Stat
              label="JavaScript length"
              value={formatCount(result.sizes.utf16)}
            />
            <Stat
              label="Bytes in UTF-8"
              value={formatCount(result.sizes.utf8)}
            />
          </dl>

          <details className="rounded-lg border border-border">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
              Every character
              {result.sizes.codePoints > TABLE_ROWS &&
                ` (the first ${TABLE_ROWS})`}
            </summary>
            <div className="max-h-96 overflow-auto border-t border-border">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-surface-muted text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">Character</th>
                    <th className="px-3 py-2 font-medium">Number</th>
                    <th className="px-3 py-2 font-medium">UTF-8</th>
                    <th className="px-3 py-2 font-medium">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {characters.map((row, index) => (
                    <tr key={index}>
                      <td className="px-3 py-1.5 font-mono">{row.char}</td>
                      <td className="px-3 py-1.5 font-mono text-xs">
                        {row.code}
                      </td>
                      <td className="px-3 py-1.5 font-mono text-xs whitespace-nowrap">
                        {row.utf8}
                      </td>
                      <td className="px-3 py-1.5 text-muted">{row.script}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </div>
  );
};

export default UnicodeInspector;
