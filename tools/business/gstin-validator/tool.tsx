"use client";

import { useId, useMemo, useState } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty, ResultRows } from "@/components/tool/calculator";
import { CheckedList, Verdict } from "@/components/tool/number-check";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { ExternalLink } from "@/components/ui/external-link";
import { Textarea } from "@/components/ui/textarea";

import { checkGstinList, reportToCsv, type GstinRow } from "./logic";

/** A made-up number: PANs never use 0000, so it belongs to nobody. */
const EXAMPLE = "27AAACT0000A1ZF";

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
        <Verdict valid={row.valid} />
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
        {report.rows.length > 1 && (
          <CheckedList
            name="GSTIN"
            detailHeading="State or problem"
            rows={report.rows.map((row) => ({
              number: row.gstin,
              valid: row.valid,
              repeated: row.repeated,
              detail: row.parts?.state ?? row.problem,
              suggestion: row.suggestion,
            }))}
            skipped={report.skipped}
            csv={() => reportToCsv(report.rows)}
            fileName="gstin-check.csv"
          />
        )}
      </div>
    </div>
  );
};

export default GstinValidator;
