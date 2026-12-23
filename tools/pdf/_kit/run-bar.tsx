"use client";

import { useMemo, type ReactNode } from "react";
import { Download, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";
import { createZip } from "@/tools/data/_table/zip";

import type { OutputFile } from "./document";
import type { JobInput, JobName, JobOutput } from "./jobs";
import { runJob } from "./run-job";
import { useTask, type Task } from "./use-task";

/** Most files listed one by one; the ZIP holds all of them. */
const LISTED = 50;

/** Names of the jobs whose result is a list of files. */
type FileJob = {
  [N in JobName]: JobOutput<N> extends OutputFile[] ? N : never;
}[JobName];

/** Guesses the type of a saved file from its name. */
const mimeOf = (name: string): string =>
  ({
    pdf: "application/pdf",
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    csv: "text/csv",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })[name.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";

/** Saves one file as it is, or several as a ZIP. */
export const saveFiles = (
  files: readonly OutputFile[],
  zipName: string,
): void => {
  const [first] = files;
  if (files.length === 1)
    downloadBlob(
      new Blob([first.data], { type: mimeOf(first.name) }),
      first.name,
    );
  else if (files.length)
    downloadBlob(
      new Blob([new Uint8Array(createZip(files))], { type: "application/zip" }),
      zipName,
    );
};

/** Shows how far a job is, with a way to stop it. */
export const JobProgress = ({
  label,
  progress,
  onCancel,
}: {
  label: string;
  progress?: { done: number; total: number };
  onCancel: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-3">
    <p role="status" className="flex items-center gap-2 text-sm font-medium">
      <LoaderCircle
        className="size-4 animate-spin text-accent"
        aria-hidden="true"
      />
      {label}
      {progress && progress.total > 1 && (
        <span className="font-normal text-muted tabular-nums">
          {progress.done} of {progress.total}
        </span>
      )}
    </p>
    <Button variant="ghost" size="sm" onClick={onCancel}>
      <X aria-hidden="true" />
      Cancel
    </Button>
  </div>
);

/** Lists finished files with their sizes and a button for each when there are several. */
export const FileResults = ({
  files,
  zipName,
  summary,
}: {
  files: readonly OutputFile[];
  zipName: string;
  summary?: ReactNode;
}) => {
  const size = useMemo(
    () => files.reduce((sum, { data }) => sum + data.byteLength, 0),
    [files],
  );
  return (
    <div className="space-y-3 rounded-lg border border-success/40 bg-success-soft px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p role="status" className="min-w-0 flex-1 text-sm">
          <span className="font-medium text-success">Saved. </span>
          {files.length === 1 ? files[0].name : pluralize(files.length, "file")}
          <span className="text-muted"> · {formatBytes(size)}</span>
          {summary && <span className="block text-muted">{summary}</span>}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => saveFiles(files, zipName)}
        >
          <Download aria-hidden="true" />
          {files.length === 1 ? "Download again" : "Download ZIP again"}
        </Button>
      </div>
      {files.length > 1 && (
        <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-md border border-border bg-surface text-sm">
          {files.slice(0, LISTED).map((file, index) => (
            <li key={index} className="flex items-center gap-3 px-3 py-1.5">
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {formatBytes(file.data.byteLength)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Download ${file.name}`}
                onClick={() => saveFiles([file], zipName)}
              >
                <Download aria-hidden="true" />
              </Button>
            </li>
          ))}
          {files.length > LISTED && (
            <li className="px-3 py-1.5 text-muted">
              and {files.length - LISTED} more in the ZIP
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

type BarProps = {
  label: string;
  busyLabel: string;
  /** Says what is missing while the button is off, or what will happen. */
  hint?: ReactNode;
  error?: string;
  zipName?: string;
  summary?: (files: readonly OutputFile[]) => ReactNode;
};

/** Button that makes files, shows how far it is, saves them and lists them. */
export const TaskBar = <Input,>({
  task,
  input,
  label,
  busyLabel,
  hint,
  error,
  zipName = "pdf-files.zip",
  summary,
}: {
  task: Task<Input, OutputFile[]>;
  /** What to run. Keep the same object while nothing changes; null turns the button off. */
  input: Input | null;
} & BarProps) => {
  const { run, cancel, read } = useTask(task);
  const { busy, progress, output: files, error: failed } = read(input);

  /** Runs the job and saves what comes out. */
  const start = async () => {
    if (!input) return;
    const made = await run(input);
    if (made) saveFiles(made, zipName);
  };

  return (
    <div className="space-y-3">
      {busy ? (
        <JobProgress label={busyLabel} progress={progress} onCancel={cancel} />
      ) : (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button size="lg" disabled={!input} onClick={() => void start()}>
            <Download aria-hidden="true" />
            {label}
          </Button>
          {hint && !error && <p className="text-sm text-muted">{hint}</p>}
        </div>
      )}
      {(error || failed) && <StatusLine error={error || failed} />}
      {files && (
        <FileResults
          files={files}
          zipName={zipName}
          summary={summary?.(files)}
        />
      )}
    </div>
  );
};

/** The same button for work that is one worker job. */
export const RunBar = <N extends FileJob>({
  job,
  ...props
}: { job: N; input: JobInput<N> | null } & BarProps) => (
  <TaskBar<JobInput<N>>
    task={(input, options) =>
      runJob(job, input, options) as Promise<OutputFile[]>
    }
    {...props}
  />
);
