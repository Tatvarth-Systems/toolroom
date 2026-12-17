"use client";

import type { ReactNode } from "react";
import { CircleCheck, CircleX, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { cn } from "@/lib/utils";

/** Rows drawn on screen; the rest are in the CSV. */
const VISIBLE_ROWS = 200;

/** A tick or a cross with words beside it, so the result never depends on colour. */
export const Verdict = ({ valid }: { valid: boolean }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 font-medium",
      valid ? "text-success" : "text-danger",
    )}
  >
    {valid ? (
      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
    ) : (
      <CircleX className="size-4 shrink-0" aria-hidden="true" />
    )}
    {valid ? "Valid format" : "Not valid"}
  </span>
);

/** One checked number; `detail` is what it says, or what is wrong with it. */
export type CheckedRow = {
  number: string;
  valid: boolean;
  repeated: boolean;
  detail?: string;
  suggestion?: string;
};

/** Table of results for a pasted list of registration numbers, with a CSV of every row. */
export const CheckedList = ({
  name,
  detailHeading,
  rows,
  skipped,
  csv,
  fileName,
  note,
}: {
  /** What each number is, e.g. "GSTIN". */
  name: string;
  detailHeading: string;
  rows: readonly CheckedRow[];
  /** Entries left out because the list was too long. */
  skipped: number;
  /** Builds the CSV text when asked for. */
  csv: () => string;
  fileName: string;
  note?: ReactNode;
}) => {
  const validCount = rows.filter((row) => row.valid).length;
  const repeatedCount = rows.filter((row) => row.repeated).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm">
          <strong>{formatNumber(rows.length)} checked:</strong>{" "}
          {formatNumber(validCount)} valid,{" "}
          {formatNumber(rows.length - validCount)} not valid
          {repeatedCount > 0 && `, ${formatNumber(repeatedCount)} repeated`}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            // The BOM makes Excel read the file as UTF-8.
            downloadText(`\uFEFF${csv()}`, fileName, "text/csv")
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
        aria-label={`${name} results`}
      >
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-surface-muted text-xs text-muted">
            <tr>
              {[name, detailHeading].map((heading) => (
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
                    {row.number}
                  </span>
                  <span className="text-xs">
                    <Verdict valid={row.valid} />
                  </span>
                </td>
                <td className="px-3 py-2">
                  {row.detail}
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
          Only the first {formatNumber(rows.length)} were checked.{" "}
          {formatNumber(skipped)} more were left out, so run those separately.
        </p>
      )}
      {note}
    </div>
  );
};
