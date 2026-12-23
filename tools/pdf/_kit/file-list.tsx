"use client";

import type { ReactNode } from "react";
import { Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";

import { EntryGate, PdfDrop } from "./pdf-input";
import { Thumbnail } from "./thumbnail";
import type { OpenPdf } from "./types";
import type { PdfsState } from "./use-pdfs";

/** Files in no special order, each with its first page and what it is still waiting for. */
export const FileList = ({
  pdfs,
  note,
  children,
}: {
  pdfs: PdfsState;
  /** Something to say about an opened file. */
  note?: (pdf: OpenPdf) => ReactNode;
  /** Shown above the list. */
  children?: ReactNode;
}) => (
  <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      {children}
      <Button
        variant="ghost"
        size="sm"
        className="ml-auto"
        onClick={pdfs.clear}
      >
        <Eraser aria-hidden="true" />
        Clear
      </Button>
    </div>
    <ul className="max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border">
      {pdfs.entries.map((entry) => (
        <li key={entry.id} className="flex items-center gap-3 bg-surface p-2">
          {entry.state === "open" ? (
            <>
              <Thumbnail
                document={entry.pdf.document}
                page={0}
                className="size-12 shrink-0 p-0"
              />
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{entry.pdf.name}</p>
                <p className="text-muted">
                  {pluralize(entry.pdf.sizes.length, "page")} ·{" "}
                  {formatBytes(entry.pdf.file.size)}
                </p>
                {note?.(entry.pdf)}
              </div>
            </>
          ) : (
            <div className="min-w-0 flex-1">
              <EntryGate entry={entry} pdfs={pdfs} />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="self-start"
            aria-label={`Remove ${entry.file.name}`}
            onClick={() => pdfs.remove(entry.id)}
          >
            <X aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ul>
    <PdfDrop pdfs={pdfs} multiple compact title="Add more PDFs" />
  </div>
);

/** Gives files names that don't clash, by adding a number to those that come up again. */
export const makeUnique = (names: readonly string[]): string[] => {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const count = (seen.get(name.toLowerCase()) ?? 0) + 1;
    seen.set(name.toLowerCase(), count);
    return count > 1 ? name.replace(/(\.[^.]*)?$/, ` (${count})$1`) : name;
  });
};
