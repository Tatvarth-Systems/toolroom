"use client";

import type { ReactNode } from "react";
import { Download, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { ComparePages } from "./compare-pages";
import type { OutputFile } from "./document";
import { JobProgress, saveFiles } from "./run-bar";
import type { OpenPdf } from "./types";
import { useTask, type Task } from "./use-task";

/** A new file with what there is to say about it. */
export type Outcome = {
  file: OutputFile;
  isGood: boolean;
  headline: string;
  notes?: readonly string[];
};

/** Describes how the size changed, e.g. "78% smaller". */
export const sizeChange = (before: number, after: number): string => {
  const change = Math.round((1 - after / before) * 100);
  if (change > 0) return `${Math.min(99, change)}% smaller`;
  return change < 0 ? `${-change}% larger` : "The same size";
};

/** Bar that shows the new size next to the old one. */
const SizeBar = ({ before, after }: { before: number; after: number }) => (
  <div className="space-y-1.5 text-sm">
    {[
      { label: "Before", bytes: before, color: "bg-border-strong" },
      { label: "After", bytes: after, color: "bg-accent" },
    ].map(({ label, bytes, color }) => (
      <div key={label} className="flex items-center gap-3">
        <span className="w-12 shrink-0 text-muted">{label}</span>
        <span className="h-2.5 min-w-0 flex-1 rounded-full bg-surface-muted">
          <span
            className={cn("block h-full min-w-1 rounded-full", color)}
            style={{ width: `${(bytes / Math.max(before, after)) * 100}%` }}
          />
        </span>
        <span className="w-20 shrink-0 text-right tabular-nums">
          {formatBytes(bytes)}
        </span>
      </div>
    ))}
  </div>
);

/** Runs a task that changes the whole look or size of a file, then shows the result beside the original before it is saved. */
export const ResultPanel = <Input, Result extends Outcome = Outcome>({
  pdf,
  input,
  task,
  label,
  busyLabel,
  hint,
  children,
}: {
  pdf: OpenPdf;
  /** What to run. Keep the same object while nothing changes; null turns the button off. */
  input: Input | null;
  task: Task<Input, Result>;
  label: string;
  busyLabel: string;
  hint?: ReactNode;
  /** Shown with the result, for instance a way to go further. */
  children?: (outcome: Result) => ReactNode;
}) => {
  const { run, cancel, read } = useTask(task);
  const { busy, progress, output, error } = read(input);
  return (
    <div className="space-y-4">
      {busy ? (
        <JobProgress label={busyLabel} progress={progress} onCancel={cancel} />
      ) : (
        !output && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              size="lg"
              disabled={!input}
              onClick={() => input && void run(input)}
            >
              <WandSparkles aria-hidden="true" />
              {label}
            </Button>
            {hint && <p className="text-sm text-muted">{hint}</p>}
          </div>
        )
      )}
      {error && <StatusLine error={error} />}
      {output && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <div role="status" className="min-w-56 flex-1 text-sm">
              <p
                className={cn(
                  "text-lg font-semibold",
                  output.isGood ? "text-success" : "text-warning",
                )}
              >
                {output.headline}
              </p>
              {output.notes?.map((note) => (
                <p key={note} className="text-muted">
                  {note}
                </p>
              ))}
            </div>
            <Button
              size="lg"
              variant={output.isGood ? "primary" : "secondary"}
              onClick={() => saveFiles([output.file], output.file.name)}
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </div>
          <SizeBar before={pdf.file.size} after={output.file.data.length} />
          {children?.(output)}
          <ComparePages before={pdf.document} after={output.file.data} />
        </div>
      )}
    </div>
  );
};
