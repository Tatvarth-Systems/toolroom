"use client";

import type { ReactNode } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/tools/data/_table/format";

import { saveEach } from "./save-files";
import type { MadeFile } from "./types";

/** Lists finished files with their sizes and a button to save each. */
export const MadeFiles = ({
  files,
  summary,
  saved = false,
}: {
  files: readonly MadeFile[];
  /** Whether the file was saved already, so that the button only repeats it. */
  saved?: boolean;
  summary?: ReactNode;
}) => (
  <div className="space-y-3 rounded-lg border border-success/40 bg-success-soft px-4 py-3">
    <div role="status" className="text-sm">
      <p className="font-medium text-success">
        {saved
          ? "Saved to your downloads."
          : files.length === 1
            ? "Your file is ready."
            : "Your files are ready."}
      </p>
      {summary && <div className="text-muted">{summary}</div>}
    </div>
    <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border bg-surface text-sm">
      {files.map(({ name, data }) => (
        <li
          key={name}
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2"
        >
          <span className="min-w-0 basis-full font-medium break-all sm:flex-1 sm:basis-0">
            {name}
          </span>
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {formatBytes(data.size)}
          </span>
          <Button
            variant={files.length === 1 && !saved ? "primary" : "secondary"}
            size="sm"
            aria-label={`Download ${name}`}
            onClick={() => downloadBlob(data, name)}
          >
            <Download aria-hidden="true" />
            {saved ? "Download again" : "Download"}
          </Button>
        </li>
      ))}
    </ul>
    {files.length > 1 && (
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => void saveEach(files)}>
          <Download aria-hidden="true" />
          Download all {files.length}
        </Button>
        <p className="text-xs text-muted">
          Your browser may ask whether this page may save several files.
        </p>
      </div>
    )}
  </div>
);
