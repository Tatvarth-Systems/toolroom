"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  Download,
  Info,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";

import {
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  OptionBar,
} from "../_table/controls";
import { delimiterName, writeCsv, type Delimiter } from "../_table/csv";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { reportRows, validateCsv, type Severity } from "./logic";

const SEVERITY = {
  error: { label: "Error", icon: CircleAlert, className: "text-danger" },
  warning: { label: "Warning", icon: TriangleAlert, className: "text-warning" },
  info: { label: "Note", icon: Info, className: "text-muted" },
} as const satisfies Record<Severity, unknown>;

const SAMPLE = `order_id,customer,amount,date
1001,"Sharma, Priya",2450,2026-11-02
1002,Arjun Mehta ,899,2026-11-02
1003,"Fernandes, Lisa",n/a,2026-11-03

1004,Ravi Kumar,6120,2026-11-04,extra
1005,=HYPERLINK("http://example.com"),1575,2026-11-05
1002,Arjun Mehta ,899,2026-11-02`;

/** CSV validator: checks a file's structure and values and lists problems with their line numbers. */
const CsvValidator = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [hasHeader, setHasHeader] = useState(true);

  const text = useDeferredValue(source.text);
  const report = useMemo(
    () => validateCsv(text, { delimiter, hasHeader }),
    [text, delimiter, hasHeader],
  );
  const counts = useMemo(() => {
    const totals: Record<Severity, number> = { error: 0, warning: 0, info: 0 };
    for (const finding of report?.findings ?? [])
      totals[finding.severity] += finding.count;
    return totals;
  }, [report]);

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV to check"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV or drop the file you want to check before importing it"
        sample={SAMPLE}
        compact
        controls={
          <InlineSelect
            label="Separator"
            value={delimiter}
            options={INPUT_DELIMITER_OPTIONS}
            onChange={setDelimiter}
          />
        }
      />
      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
      </OptionBar>

      {report && (
        <section aria-label="Validation results" className="space-y-3">
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
            role="status"
          >
            {report.findings.length === 0 ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-success">
                <CircleCheck className="size-4" aria-hidden="true" />
                No problems found
              </span>
            ) : (
              (Object.keys(SEVERITY) as Severity[]).map((severity) => {
                const { icon: Icon, label, className } = SEVERITY[severity];
                return (
                  <span
                    key={severity}
                    className={cn(
                      "inline-flex items-center gap-1.5 font-medium",
                      className,
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {formatCount(counts[severity])} {label.toLowerCase()}
                    {counts[severity] === 1 ? "" : "s"}
                  </span>
                );
              })
            )}
            <span className="text-muted">
              {formatCount(report.rows)} rows · {formatCount(report.columns)}{" "}
              columns · {delimiterName(report.delimiter)}-separated
            </span>
            {report.findings.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                className="ml-auto"
                onClick={() =>
                  downloadText(
                    writeCsv(reportRows(report)),
                    `${(source.file?.name ?? "data").replace(/\.[^.]+$/, "")}-report.csv`,
                    "text/csv",
                  )
                }
              >
                <Download aria-hidden="true" />
                Download report
              </Button>
            )}
          </div>

          {report.findings.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {report.findings.map((finding, index) => {
                const {
                  icon: Icon,
                  label,
                  className,
                } = SEVERITY[finding.severity];
                return (
                  <li
                    key={`${finding.rule}-${finding.column ?? ""}-${index}`}
                    className="flex gap-3 px-3 py-2.5 text-sm"
                  >
                    <Icon
                      className={cn("mt-0.5 size-4 shrink-0", className)}
                      aria-label={label}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p>
                        <span className="font-medium">{finding.rule}</span>
                        {finding.column && (
                          <span className="text-muted">
                            {" "}
                            in {finding.column}
                          </span>
                        )}
                        <span className="text-muted">
                          {" "}
                          · {formatCount(finding.count)}×
                        </span>
                      </p>
                      <p className="text-muted">{finding.message}</p>
                      <p className="text-xs text-muted">
                        {finding.lines.length === 1 ? "Line" : "Lines"}{" "}
                        {finding.lines.join(", ")}
                        {finding.count > finding.lines.length && ", …"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};

export default CsvValidator;
