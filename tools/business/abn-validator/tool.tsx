"use client";

import { useId, useMemo, useState } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty, ResultRows } from "@/components/tool/calculator";
import { CheckedList, Verdict } from "@/components/tool/number-check";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { Textarea } from "@/components/ui/textarea";
import { toCsv } from "@/lib/csv";

import { checkAbnList, type AbnRow } from "./logic";

/** The Australian Business Register's own worked example. */
const EXAMPLE = "51 824 753 556";

/** Builds the CSV of a checked list. */
const abnCsv = (rows: readonly AbnRow[]): string =>
  toCsv([
    ["ABN", "Result", "Last nine digits", "Problem", "Suggested", "Repeated"],
    ...rows.map((row) => [
      row.abn,
      row.valid ? "Valid format" : "Not valid",
      row.lastNine ?? "",
      row.problem ?? "",
      row.suggestion ?? "",
      row.repeated ? "Yes" : "",
    ]),
  ]);

/** Full result for one number: its parts, or what is wrong with it. */
const SingleResult = ({
  row,
  onUse,
}: {
  row: AbnRow;
  onUse: (abn: string) => void;
}) => (
  <div className="space-y-5">
    <div
      role="status"
      className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p className="text-lg">
        <Verdict valid={row.valid} />
      </p>
      <p className="font-mono text-xl font-semibold break-all sm:text-2xl">
        {row.abn}
      </p>
      {row.problem && <p className="text-sm leading-relaxed">{row.problem}.</p>}
      {row.suggestion && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          A company with this ACN would usually have the ABN{" "}
          <span className="font-mono font-semibold">{row.suggestion}</span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onUse(row.suggestion!)}
          >
            Check this
          </Button>
        </p>
      )}
    </div>
    {row.lastNine && (
      <>
        <ResultRows
          rows={[
            {
              label: "Check digits",
              value: `${row.abn.slice(0, 2)}, they match`,
            },
            {
              label: "Likely ACN, for a company",
              value: row.lastNine,
            },
          ]}
        />
        <CopyButton value={row.abn} label="Copy ABN" />
      </>
    )}
  </div>
);

/** ABN validator UI: checks one Australian Business Number in detail, or a whole pasted list. */
const AbnValidator = () => {
  const id = useId();
  const [text, setText] = useState(EXAMPLE);
  const report = useMemo(() => checkAbnList(text), [text]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-3">
        <label htmlFor={id} className="block text-sm font-medium">
          ABN, or a list with one on each line
        </label>
        <Textarea
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          placeholder="Type or paste an ABN"
          className="font-mono text-base"
        />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-sm text-xs leading-relaxed text-muted">
            This checks the digits only. To see who holds the number and whether
            it is active, use{" "}
            <ExternalLink
              href="https://abr.business.gov.au/"
              className="font-medium text-foreground underline underline-offset-4 hover:text-accent"
            >
              ABN Lookup
            </ExternalLink>
            , the government&apos;s free search.
          </p>
          <Button variant="ghost" size="sm" onClick={() => setText("")}>
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div className="min-w-0">
        {report.rows.length === 0 && (
          <ResultEmpty>Enter an ABN to check it</ResultEmpty>
        )}
        {report.rows.length === 1 && (
          <SingleResult row={report.rows[0]} onUse={setText} />
        )}
        {report.rows.length > 1 && (
          <CheckedList
            name="ABN"
            detailHeading="Result"
            rows={report.rows.map((row) => ({
              number: row.abn,
              valid: row.valid,
              repeated: row.repeated,
              detail: row.problem ?? "Check digits match",
              suggestion: row.suggestion,
            }))}
            skipped={report.skipped}
            csv={() => abnCsv(report.rows)}
            fileName="abn-check.csv"
          />
        )}
      </div>
    </div>
  );
};

export default AbnValidator;
