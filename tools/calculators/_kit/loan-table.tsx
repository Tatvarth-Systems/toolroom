"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { roundTo } from "@/lib/money";

import { byLoanYear, type LoanRow } from "./loan";

const VIEWS = [
  { value: "year", label: "By year" },
  { value: "month", label: "By month" },
] as const;

/** Writes a schedule as CSV, with plain numbers a spreadsheet can add up. */
const scheduleCsv = (rows: readonly LoanRow[], withExtra: boolean): string =>
  [
    [
      "Month",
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

/** A repayment schedule by year or month, with a CSV download of every month. */
export const LoanTable = ({
  rows,
  money,
  filename,
  withExtra = false,
}: {
  rows: readonly LoanRow[];
  money: (value: number) => string;
  filename: string;
  withExtra?: boolean;
}) => {
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("year");
  const shown = view === "year" ? byLoanYear(rows) : rows;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Show schedule"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            downloadText(
              scheduleCsv(rows, withExtra),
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
          view === "year" ? "Year" : "Month",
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
