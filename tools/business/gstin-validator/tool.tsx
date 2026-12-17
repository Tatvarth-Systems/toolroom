"use client";

import { useId, useMemo, useState } from "react";
import { CircleCheck, CircleX, Download, Eraser } from "lucide-react";

import { ResultEmpty, ResultRows } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { Textarea } from "@/components/ui/textarea";
import { downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

import {
  checkGstinList,
  MAX_GSTINS,
  reportToCsv,
  type GstinReport,
  type GstinRow,
} from "./logic";

/** A made-up number: PANs never use 0000, so it belongs to nobody. */
const EXAMPLE = "27AAACT0000A1ZF";
/** Rows drawn on screen; the rest are in the CSV. */
const VISIBLE_ROWS = 200;

/** How the fifteen characters break up, by start and end. */
const SEGMENTS = [
  { label: "State", from: 0, to: 2 },
  { label: "PAN", from: 2, to: 12 },
  { label: "No.", from: 12, to: 13 },
  { label: "Type", from: 13, to: 14 },
  { label: "Check", from: 14, to: 15 },
] as const;

/** Shows a valid GSTIN pulled apart into its five pieces. */
const Anatomy = ({ gstin }: { gstin: string }) => (
  <div
    className="flex flex-wrap gap-x-1 gap-y-3 sm:gap-x-1.5"
    aria-hidden="true"
  >
    {SEGMENTS.map((segment) => (
      <div key={segment.label} className="space-y-1 text-center">
        <p className="rounded-md border border-border-strong bg-surface px-1.5 py-1.5 font-mono text-base font-semibold sm:px-2 sm:text-2xl sm:tracking-wider">
          {gstin.slice(segment.from, segment.to)}
        </p>
        <p className="text-xs text-muted">{segment.label}</p>
      </div>
    ))}
  </div>
);

/** A tick or a cross with words beside it, so the result never depends on colour. */
const Verdict = ({ row }: { row: GstinRow }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 font-medium",
      row.valid ? "text-success" : "text-danger",
    )}
  >
    {row.valid ? (
      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
    ) : (
      <CircleX className="size-4 shrink-0" aria-hidden="true" />
    )}
    {row.valid ? "Valid format" : "Not valid"}
  </span>
);

/** Full result for a single number: what it says, or what is wrong and how to fix it. */
const SingleResult = ({
  row,
  onUse,
}: {
  row: GstinRow;
  onUse: (gstin: string) => void;
}) => (
  <div className="space-y-5">
    <div
      role="status"
      className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p className="text-lg">
        <Verdict row={row} />
      </p>
      {row.parts && <Anatomy gstin={row.gstin} />}
      {row.problem && <p className="text-sm leading-relaxed">{row.problem}.</p>}
      {row.suggestion && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          Did you mean{" "}
          <span className="font-mono font-semibold">{row.suggestion}</span>?
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onUse(row.suggestion!)}
          >
            Use this
          </Button>
        </p>
      )}
    </div>
    {row.parts && (
      <>
        <ResultRows
          rows={[
            {
              label: "State",
              value: `${row.parts.state} (${row.parts.stateCode})`,
            },
            { label: "PAN inside it", value: row.parts.pan },
            ...(row.parts.holder
              ? [{ label: "PAN belongs to", value: row.parts.holder }]
              : []),
            {
              label: "Registration on this PAN in the state",
              value: `No. ${row.parts.entity}`,
            },
            { label: "Type", value: row.parts.kind },
            {
              label: "Check character",
              value: `${row.parts.checkDigit}, matches`,
            },
          ]}
        />
        <CopyButton value={row.gstin} label="Copy GSTIN" />
      </>
    )}
  </div>
);

/** Table of results for a pasted list, with a CSV of every row. */
const ListResult = ({ report }: { report: GstinReport }) => {
  const { rows, validCount, repeatedCount, skipped } = report;
  const badCount = rows.length - validCount;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          <strong>{formatNumber(rows.length)} checked:</strong>{" "}
          {formatNumber(validCount)} valid, {formatNumber(badCount)} not valid
          {repeatedCount > 0 && `, ${formatNumber(repeatedCount)} repeated`}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            // The BOM makes Excel read the file as UTF-8.
            downloadText(
              `\uFEFF${reportToCsv(rows)}`,
              "gstin-check.csv",
              "text/csv",
            )
          }
        >
          <Download aria-hidden="true" />
          Download CSV
        </Button>
      </div>
      <div
        className="max-h-112 overflow-auto rounded-card border border-border"
        tabIndex={0}
        role="region"
        aria-label="GSTIN results"
      >
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-surface-muted text-xs text-muted">
            <tr>
              {["GSTIN", "State or problem"].map((heading) => (
                <th key={heading} scope="col" className="px-3 py-2 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.slice(0, VISIBLE_ROWS).map((row, index) => (
              <tr key={index} className="align-top">
                <td className="w-40 px-3 py-2">
                  <span className="block min-w-32 font-mono text-[13px] break-all">
                    {row.gstin}
                  </span>
                  <span className="text-xs">
                    <Verdict row={row} />
                  </span>
                </td>
                <td className="px-3 py-2">
                  {row.parts?.state ?? row.problem}
                  {row.suggestion && (
                    <>
                      . Did you mean{" "}
                      <span className="font-mono break-all">
                        {row.suggestion}
                      </span>
                      ?
                    </>
                  )}
                  {row.repeated && (
                    <span className="text-muted"> (repeated)</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > VISIBLE_ROWS && (
        <p className="text-xs text-muted">
          Showing the first {VISIBLE_ROWS}. The CSV has all of them.
        </p>
      )}
      {skipped > 0 && (
        <p className="text-sm text-danger">
          Only the first {formatNumber(MAX_GSTINS)} were checked.{" "}
          {formatNumber(skipped)} more were left out, so run those separately.
        </p>
      )}
    </div>
  );
};

/** GSTIN validator UI: checks one number in detail or a whole pasted list. */
const GstinValidator = () => {
  const id = useId();
  const [text, setText] = useState(EXAMPLE);
  const report = useMemo(() => checkGstinList(text), [text]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-3">
        <label htmlFor={id} className="block text-sm font-medium">
          GSTIN, or a list with one on each line
        </label>
        <Textarea
          id={id}
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="Type or paste a GSTIN"
          className="font-mono text-base uppercase placeholder:normal-case"
        />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-sm text-xs leading-relaxed text-muted">
            This checks how the number is built. To see whether it is registered
            and active, use{" "}
            <ExternalLink
              href="https://services.gst.gov.in/services/searchtp"
              className="font-medium text-foreground underline underline-offset-4 hover:text-accent"
            >
              Search Taxpayer on the GST portal
            </ExternalLink>
            .
          </p>
          <Button variant="ghost" size="sm" onClick={() => setText("")}>
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <div className="min-w-0">
        {report.rows.length === 0 && (
          <ResultEmpty>Enter a GSTIN to check it</ResultEmpty>
        )}
        {report.rows.length === 1 && (
          <SingleResult row={report.rows[0]} onUse={setText} />
        )}
        {report.rows.length > 1 && <ListResult report={report} />}
      </div>
    </div>
  );
};

export default GstinValidator;
