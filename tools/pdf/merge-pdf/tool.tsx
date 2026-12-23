"use client";

import { useMemo, useState, type DragEvent } from "react";
import { ArrowDown, ArrowDownAZ, ArrowUp, Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn, pluralize } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";
import { formatBytes } from "@/tools/data/_table/format";

import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import { readRangeGroups } from "../_kit/page-ranges";
import { EntryGate, PdfDrop, PdfWarnings } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import { Thumbnail } from "../_kit/thumbnail";
import { usePdfs, type Entry } from "../_kit/use-pdfs";

const byName = new Intl.Collator(undefined, { numeric: true });

/** Reads the pages wanted from one file; an empty box means all of them. */
const readPages = (text: string, count: number) => {
  const groups = readRangeGroups(text, count);
  if (!groups.ok) return { pages: [], error: groups.error };
  const pages = groups.value.flat();
  return {
    pages: pages.length
      ? pages
      : Array.from({ length: count }, (_, page) => page),
  };
};

/** Merge PDF: puts files in order and joins them, with a choice of pages from each. */
const MergePdf = () => {
  const pdfs = usePdfs({ multiple: true });
  const { entries } = pdfs;
  const [ranges, setRanges] = useState<Readonly<Record<number, string>>>({});
  const [fileBookmarks, setFileBookmarks] = useState(true);
  const [newSheet, setNewSheet] = useState(false);
  const [name, setName] = useState("merged");
  const [dragged, setDragged] = useState<number>();

  const rows = useMemo(
    () =>
      entries.map((entry) => ({
        entry,
        ...(entry.state === "open"
          ? readPages(ranges[entry.id] ?? "", entry.pdf.sizes.length)
          : { pages: [], error: undefined }),
      })),
    [entries, ranges],
  );
  const opened = entries.flatMap((entry) =>
    entry.state === "open" ? [entry.pdf] : [],
  );
  const total = rows.reduce((sum, { pages }) => sum + pages.length, 0);
  const waiting = entries.find((entry) => entry.state !== "open");
  const wrong = rows.find(({ error }) => error);

  const input = useMemo(() => {
    if (rows.length < 2 || waiting || wrong) return null;
    return {
      files: rows.flatMap(({ entry, pages }) =>
        entry.state === "open"
          ? [
              {
                source: { file: entry.file, password: entry.pdf.password },
                title: stem(entry.pdf.name),
                pages,
              },
            ]
          : [],
      ),
      fileBookmarks,
      newSheet,
      name: pdfName(name, "merged"),
    };
  }, [rows, waiting, wrong, fileBookmarks, newSheet, name]);

  /** Moves the dragged file to the row under the pointer. */
  const hover = (event: DragEvent, index: number) => {
    if (dragged === undefined) return;
    event.preventDefault();
    if (entries[index].id !== dragged) pdfs.move(dragged, index);
  };

  /** One file of the list with its first page, pages to take and place in the order. */
  const row = (entry: Entry, index: number) => (
    <li
      key={entry.id}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", entry.file.name);
        setDragged(entry.id);
      }}
      onDragOver={(event) => hover(event, index)}
      onDrop={(event) => event.preventDefault()}
      onDragEnd={() => setDragged(undefined)}
      className={cn(
        "flex flex-wrap items-center gap-3 bg-surface p-3",
        dragged === entry.id && "opacity-50",
      )}
    >
      <span className="w-5 text-right text-sm text-muted tabular-nums">
        {index + 1}
      </span>
      {entry.state === "open" ? (
        <>
          <Thumbnail
            document={entry.pdf.document}
            page={rows[index].pages[0] ?? 0}
            className="size-14 cursor-grab p-0"
          />
          <p className="min-w-40 flex-1 text-sm">
            <span className="block font-medium break-all">
              {entry.pdf.name}
            </span>
            <span className="text-muted">
              {pluralize(entry.pdf.sizes.length, "page")} ·{" "}
              {formatBytes(entry.file.size)}
            </span>
            {rows[index].error && (
              <span role="alert" className="block text-danger">
                {rows[index].error}
              </span>
            )}
          </p>
          <label className="flex items-center gap-2 text-sm text-muted">
            Pages
            <Input
              value={ranges[entry.id] ?? ""}
              onChange={(event) =>
                setRanges({ ...ranges, [entry.id]: event.target.value })
              }
              placeholder="All"
              aria-label={`Pages to take from ${entry.pdf.name}, for example 1-3, 7`}
              aria-invalid={Boolean(rows[index].error)}
              className="h-9 w-28"
              spellCheck={false}
              autoComplete="off"
            />
          </label>
        </>
      ) : (
        <div className="min-w-60 flex-1">
          <EntryGate entry={entry} pdfs={pdfs} />
        </div>
      )}
      <div className="ml-auto flex">
        <Button
          variant="ghost"
          size="icon"
          disabled={index === 0}
          aria-label={`Move ${entry.file.name} up`}
          onClick={() => pdfs.move(entry.id, index - 1)}
        >
          <ArrowUp aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={index === entries.length - 1}
          aria-label={`Move ${entry.file.name} down`}
          onClick={() => pdfs.move(entry.id, index + 1)}
        >
          <ArrowDown aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove ${entry.file.name}`}
          onClick={() => pdfs.remove(entry.id)}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </li>
  );

  if (!entries.length)
    return (
      <PdfDrop
        pdfs={pdfs}
        multiple
        title="Drop the PDFs to join, or add them one by one"
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted">
          Files are joined from top to bottom. Drag a row or use the arrows.
        </p>
        <div className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={entries.length < 2}
            onClick={() =>
              pdfs.reorder(
                [...entries]
                  .sort((a, b) => byName.compare(a.file.name, b.file.name))
                  .map(({ id }) => id),
              )
            }
          >
            <ArrowDownAZ aria-hidden="true" />
            Sort by name
          </Button>
          <Button variant="ghost" size="sm" onClick={pdfs.clear}>
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>
      <ol className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {entries.map(row)}
      </ol>
      <PdfDrop pdfs={pdfs} multiple compact title="Add more PDFs" />
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
        <Checkbox
          label="Add a bookmark for each file"
          checked={fileBookmarks}
          onChange={(event) => setFileBookmarks(event.target.checked)}
        />
        <Checkbox
          label="Start each file on a new sheet (two-sided printing)"
          checked={newSheet}
          onChange={(event) => setNewSheet(event.target.checked)}
        />
      </OptionBar>
      <PdfWarnings pdfs={opened} />
      <RunBar
        job="merge"
        input={input}
        label="Merge PDFs"
        busyLabel="Merging files"
        hint={
          entries.length < 2
            ? "Add at least two files."
            : waiting
              ? `${waiting.file.name} isn't ready yet.`
              : !wrong &&
                `${pluralize(entries.length, "file")}, ${pluralize(total, "page")}`
        }
      />
    </div>
  );
};

export default MergePdf;
