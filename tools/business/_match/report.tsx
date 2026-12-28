"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { formatCount } from "@/tools/data/_table/format";

/** One kind of result with its rows ready to show. */
export type ReportView = {
  id: string;
  label: string;
  about: string;
  headers: string[];
  rows: string[][];
};

/** Lists the results by kind, with a CSV of the kind in view or of everything. */
export const MatchReport = ({
  views,
  filename,
}: {
  views: readonly ReportView[];
  filename: string;
}) => {
  const [chosen, setChosen] = useState("");
  const view =
    views.find(({ id }) => id === chosen) ??
    views.find(({ rows }) => rows.length > 0) ??
    views[0];

  /** Saves rows as a CSV that Excel opens safely and with the right letters. */
  const save = (rows: string[][], name: string) =>
    downloadText(
      writeCsv(rows, { bom: true, guardFormulas: true }),
      `${name}.csv`,
      "text/csv",
    );

  return (
    <section aria-label="Results" className="space-y-3">
      <SegmentedControl
        label="Show"
        options={views.map(({ id, label, rows }) => ({
          value: id,
          label: `${label} ${formatCount(rows.length)}`,
        }))}
        value={view.id}
        onChange={setChosen}
        className="max-w-full flex-wrap"
      />
      <p className="text-sm text-muted">{view.about}</p>
      {view.rows.length > 0 ? (
        <DataGrid
          key={view.id}
          headers={view.headers}
          rows={view.rows}
          caption={view.label}
        />
      ) : (
        <p className="rounded-lg border border-border px-4 py-3 text-sm">
          Nothing here.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!view.rows.length}
          onClick={() =>
            save([view.headers, ...view.rows], `${filename}-${view.id}`)
          }
        >
          <Download aria-hidden="true" />
          This list as CSV
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            save(
              [
                ["Result", ...views[0].headers],
                ...views.flatMap(({ label, rows }) =>
                  rows.map((row) => [label, ...row]),
                ),
              ],
              filename,
            )
          }
        >
          <Download aria-hidden="true" />
          Everything as CSV
        </Button>
      </div>
    </section>
  );
};
