"use client";

import { useId, type ReactNode } from "react";
import { Eraser } from "lucide-react";

import { ResultEmpty } from "@/components/tool/calculator";
import {
  CheckedList,
  Verdict,
  type CheckedRow,
} from "@/components/tool/number-check";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** The answer for one number: whether it can be right, what is wrong, and a fix when there is one. */
export const NumberVerdict = ({
  row,
  onUse,
  children,
}: {
  row: CheckedRow;
  onUse?: (number: string) => void;
  /** Details of a number that passed. */
  children?: ReactNode;
}) => (
  <div className="space-y-5">
    <div
      role="status"
      className="space-y-3 rounded-card border border-border-strong bg-surface-muted px-5 py-4"
    >
      <p className="text-lg">
        <Verdict valid={row.valid} />
      </p>
      <p className="font-mono text-xl font-semibold wrap-anywhere">
        {row.number}
      </p>
      {row.detail && <p className="text-sm leading-relaxed">{row.detail}.</p>}
      {row.suggestion && (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          Did you mean{" "}
          <span className="font-mono font-semibold wrap-anywhere">
            {row.suggestion}
          </span>
          ?
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onUse?.(row.suggestion!)}
          >
            Check this
          </Button>
        </p>
      )}
    </div>
    {row.valid && children}
  </div>
);

/** A box for one number or a pasted list, with the answer or a table of answers beside it. */
export const NumberPage = ({
  name,
  text,
  onText,
  placeholder,
  note,
  options,
  rows,
  skipped,
  single,
  csv,
  fileName,
}: {
  /** What each number is, e.g. "IBAN". */
  name: string;
  text: string;
  onText: (text: string) => void;
  placeholder: string;
  /** What the check can't tell, and where to find out. */
  note: ReactNode;
  /** Settings above the box. */
  options?: ReactNode;
  rows: readonly CheckedRow[];
  skipped: number;
  /** Draws the answer when there is only one number. */
  single: () => ReactNode;
  csv: () => string;
  fileName: string;
}) => {
  const id = useId();
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        {options}
        <div className="space-y-3">
          <label htmlFor={id} className="block text-sm font-medium">
            {name}, or a list with one on each line
          </label>
          <Textarea
            id={id}
            value={text}
            onChange={(event) => onText(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            placeholder={placeholder}
            className="font-mono text-base"
          />
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="max-w-sm text-xs leading-relaxed text-muted">
              {note}
            </p>
            <Button variant="ghost" size="sm" onClick={() => onText("")}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </div>
        </div>
      </div>
      <div className="min-w-0">
        {rows.length === 0 && (
          <ResultEmpty>Enter a number to check it</ResultEmpty>
        )}
        {rows.length === 1 && single()}
        {rows.length > 1 && (
          <CheckedList
            name={name}
            detailHeading="Result"
            rows={rows}
            skipped={skipped}
            csv={csv}
            fileName={fileName}
          />
        )}
      </div>
    </div>
  );
};
