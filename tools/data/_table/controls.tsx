"use client";

import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

import { Select } from "@/components/ui/select";

import type { CsvIssue, Delimiter } from "./csv";
import { formatCount, type JsonIndent } from "./format";

const SHOWN_ISSUES = 5;

/** A labelled native select, laid out inline for a tool's option bar. */
export const InlineSelect = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) => (
  <label className="flex max-w-full items-center gap-2 text-sm">
    <span className="text-muted">{label}</span>
    <Select
      className="min-w-0"
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  </label>
);

export const DELIMITER_OPTIONS = [
  { value: ",", label: "Comma (,)" },
  { value: ";", label: "Semicolon (;)" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipe (|)" },
] as const satisfies readonly { value: Delimiter; label: string }[];

export const INPUT_DELIMITER_OPTIONS = [
  { value: "auto", label: "Detect" },
  ...DELIMITER_OPTIONS,
] as const satisfies readonly { value: Delimiter | "auto"; label: string }[];

export const INDENT_OPTIONS = [
  { value: "2", label: "2 spaces" },
  { value: "4", label: "4 spaces" },
  { value: "tab", label: "Tabs" },
  { value: "none", label: "Minified" },
] as const satisfies readonly { value: JsonIndent; label: string }[];

/** A row of options above a tool's input and output. */
export const OptionBar = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-lg border border-border bg-surface-muted/40 px-3 py-2.5">
    {children}
  </div>
);

/** Status line: an error, a success summary, or nothing while the input is empty. */
export const StatusLine = ({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) => (
  <div role="status" className="min-h-6 text-sm">
    {error ? (
      <span className="inline-flex items-start gap-1.5 text-danger">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {error}
      </span>
    ) : (
      success && (
        <span className="inline-flex items-start gap-1.5 text-success">
          <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {success}
        </span>
      )
    )}
  </div>
);

/** Lists the first few problems found in the input, with line numbers, and how many more there are. */
export const Notes = ({ notes }: { notes: readonly string[] }) =>
  notes.map((note) => (
    <p key={note} className="text-sm text-warning">
      {note}
    </p>
  ));

/** Lists problems found in the input, with their lines. */
export const IssueList = ({ issues }: { issues: readonly CsvIssue[] }) =>
  issues.length > 0 && (
    <div className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium text-warning">
        <TriangleAlert className="size-4" aria-hidden="true" />
        {issues.length === 1
          ? "1 thing to check in the input"
          : `${formatCount(issues.length)} things to check in the input`}
      </p>
      <ul className="mt-2 space-y-1 text-foreground">
        {issues.slice(0, SHOWN_ISSUES).map((issue, index) => (
          <li key={index}>
            <span className="font-medium tabular-nums">Line {issue.line}:</span>{" "}
            {issue.message}
          </li>
        ))}
      </ul>
      {issues.length > SHOWN_ISSUES && (
        <p className="mt-1 text-muted">
          and {formatCount(issues.length - SHOWN_ISSUES)} more like these.
        </p>
      )}
    </div>
  );

/** Status line for parse results that carry an optional line and column. */
export const errorText = (error: {
  message: string;
  line?: number;
  column?: number;
}): string =>
  error.line
    ? `${error.message} (line ${error.line}${error.column ? `, column ${error.column}` : ""})`
    : error.message;
