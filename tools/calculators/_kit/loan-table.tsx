"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { roundTo } from "@/lib/money";

import { byLoanYear, type LoanRow } from "./loan";

type View = "year" | "payment";

/** Writes a schedule as CSV, with plain numbers a spreadsheet can add up. */
const scheduleCsv = (
  rows: readonly LoanRow[],
  withExtra: boolean,
  step: string,
): string =>
  [
    [
      step,
      "Paid",
      "Interest",
      "Principal",
      ...(withExtra ? ["Extra"] : []),
      "Balance",
    ],
    ...rows.map((row) => [
      row.month,
      ...[
        row.paid,
        row.interest,
        row.principal,
        ...(withExtra ? [row.extra] : []),
        row.balance,
      ].map((value) => roundTo(value)),
    ]),
  ]
    .map((cells) => cells.join(","))
    .join("\r\n");

/** A repayment schedule by year or month, with a CSV download of every payment. */
export const LoanTable = ({
  rows,
  money,
  filename,
  withExtra = false,
  perYear = 12,
}: {
  rows: readonly LoanRow[];
  money: (value: number) => string;
  filename: string;
  withExtra?: boolean;
  /** Payments in a year; the rows are numbered by payment when it isn't 12. */
  perYear?: number;
}) => {
  const [view, setView] = useState<View>("year");
  const shown = view === "year" ? byLoanYear(rows, perYear) : rows;
  const step = perYear === 12 ? "Month" : "Payment";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Show schedule"
          options={[
            { value: "year", label: "By year" },
            { value: "payment", label: `By ${step.toLowerCase()}` },
          ]}
          value={view}
          onChange={setView}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            downloadText(
              scheduleCsv(rows, withExtra, step),
              filename,
              "text/csv;charset=utf-8",
            )
          }
        >
          <Download aria-hidden="true" />
          Download CSV
        </Button>
      </div>
      <FigureTable
        caption="Repayment schedule"
        head={[
          view === "year" ? "Year" : step,
          "Interest",
          "Principal",
          ...(withExtra ? ["Of which extra"] : []),
          "Balance",
        ]}
        rows={shown.map((row) => [
          String(row.month),
          money(row.interest),
          money(row.principal),
          ...(withExtra ? [money(row.extra)] : []),
          money(row.balance),
        ])}
      />
    </div>
  );
};
