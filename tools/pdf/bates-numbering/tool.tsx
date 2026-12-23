"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowDownAZ, ArrowUp, Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toCsv } from "@/lib/csv";
import { pluralize } from "@/lib/utils";
import { InlineSelect, StatusLine } from "@/tools/data/_table/controls";
import { InlineText } from "@/tools/text/_kit/inline-text";

import { safeName } from "../_kit/file-name";
import type { JobInput } from "../_kit/jobs";
import { MM } from "../_kit/paper";
import { EntryGate, PdfDrop, PdfWarnings } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import { Thumbnail } from "../_kit/thumbnail";
import { usePdfs } from "../_kit/use-pdfs";
import { InlineNumber, LookFields } from "../_marks/look-fields";
import type { Look } from "../_marks/marks";
import { EDGES, SIDES, type Spot } from "../_marks/slots";
import { SpotPicker } from "../_marks/spot-picker";
import { StampLayout } from "../_marks/stamp-layout";
import { StampPreview } from "../_marks/stamp-preview";
import { useFaces } from "../_marks/use-faces";
import {
  indexRows,
  nameBates,
  planBates,
  writeBates,
  type Naming,
} from "./plan";

const NAMINGS = [
  { value: "both", label: "Numbers and old name" },
  { value: "range", label: "Numbers only" },
  { value: "same", label: "Old name" },
] as const;

const SPOTS = EDGES.flatMap((edge) =>
  SIDES.map((side) => ({
    value: `${edge}-${side}` as Spot,
    label: `${edge === "top" ? "Top" : "Bottom"} ${side}`,
  })),
);

const byName = new Intl.Collator(undefined, { numeric: true });

/** Gives each name once, by adding a number to those that come up again. */
const makeUnique = (names: readonly string[]): string[] => {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const count = (seen.get(name.toLowerCase()) ?? 0) + 1;
    seen.set(name.toLowerCase(), count);
    return count > 1 ? `${name} (${count})` : name;
  });
};

/** Bates Numbering: gives every page of a set of files its own running number. */
const BatesNumbering = () => {
  const pdfs = usePdfs({ multiple: true });
  const { entries } = pdfs;
  const [prefix, setPrefix] = useState("ABC");
  const [suffix, setSuffix] = useState("");
  const [digits, setDigits] = useState(6);
  const [start, setStart] = useState(1);
  const [spot, setSpot] = useState<Spot>("bottom-right");
  const [note, setNote] = useState("");
  const [noteSpot, setNoteSpot] = useState<Spot>("bottom-left");
  const [look, setLook] = useState<Look>({
    font: "sans",
    size: 10,
    color: "#000000",
  });
  const [edge, setEdge] = useState(8);
  const [side, setSide] = useState(12);
  const [naming, setNaming] = useState<Naming>("both");
  const [withIndex, setWithIndex] = useState(true);
  const [shown, setShown] = useState<number>();
  const ready = useFaces([look]);

  const opened = useMemo(
    () =>
      entries.flatMap((entry) => (entry.state === "open" ? [entry.pdf] : [])),
    [entries],
  );
  const waiting = entries.find((entry) => entry.state !== "open");
  const plan = useMemo(() => {
    const files = planBates(opened, {
      prefix,
      suffix,
      digits,
      start,
      spot,
      note,
      noteSpot,
      look,
      margin: { edge: edge * MM, side: side * MM },
    });
    const names = makeUnique(
      files.map((file) => safeName(nameBates(file, naming)) || "numbered"),
    );
    return files.map((file, index) => ({
      ...file,
      savedAs: `${names[index]}.pdf`,
    }));
  }, [
    opened,
    prefix,
    suffix,
    digits,
    start,
    spot,
    note,
    noteSpot,
    look,
    edge,
    side,
    naming,
  ]);
  const total = plan.reduce((sum, { pages }) => sum + pages, 0);
  const isTaken = Boolean(note.trim()) && spot === noteSpot;
  const input = useMemo(
    (): JobInput<"bates"> | null =>
      opened.length && !waiting && !isTaken
        ? {
            files: opened.map(({ file, password }, index) => ({
              source: { file, password },
              marks: plan[index].marks,
              name: plan[index].savedAs,
            })),
            index: withIndex ? toCsv(indexRows(plan)) : undefined,
          }
        : null,
    [opened, waiting, isTaken, plan, withIndex],
  );
  const current = opened.find(({ id }) => id === shown) ?? opened[0];

  if (!entries.length)
    return (
      <PdfDrop
        pdfs={pdfs}
        multiple
        title="Drop the PDFs to number, or add them one by one"
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted">
          Counting goes through the files from top to bottom.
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
      <ol className="max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border">
        {entries.map((entry, index) => {
          const place =
            entry.state === "open" ? opened.indexOf(entry.pdf) : undefined;
          return (
            <li
              key={entry.id}
              className="flex flex-wrap items-center gap-3 bg-surface p-2"
            >
              {entry.state === "open" && place !== undefined ? (
                <button
                  type="button"
                  aria-label={`Show ${entry.pdf.name}`}
                  aria-pressed={current === entry.pdf}
                  onClick={() => setShown(entry.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left text-sm"
                >
                  <Thumbnail
                    document={entry.pdf.document}
                    page={0}
                    className="size-12 shrink-0 p-0"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {entry.pdf.name}
                    </span>
                    <span className="block text-muted tabular-nums">
                      {plan[place].first === plan[place].last
                        ? plan[place].first
                        : `${plan[place].first} to ${plan[place].last}`}
                    </span>
                  </span>
                </button>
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
        })}
      </ol>
      <PdfDrop pdfs={pdfs} multiple compact title="Add more PDFs" />
      {current && (
        <StampLayout
          preview={
            <StampPreview
              key={current.id}
              pdf={current}
              marksOf={(page) =>
                ready ? plan[opened.indexOf(current)]?.marks[page] : []
              }
              caption={() => current.name}
            />
          }
        >
          <div className="flex flex-wrap gap-x-6 gap-y-4">
            <SpotPicker label="Place" value={spot} onChange={setSpot} />
            <div className="min-w-56 flex-1 space-y-3">
              <InlineText label="Prefix" value={prefix} onChange={setPrefix} />
              <div className="flex flex-wrap gap-x-5 gap-y-3">
                <InlineNumber
                  label="Start with"
                  value={start}
                  min={0}
                  max={999999999}
                  onChange={(value) => setStart(Math.round(value))}
                />
                <InlineNumber
                  label="Digits"
                  value={digits}
                  min={1}
                  max={12}
                  onChange={(value) => setDigits(Math.round(value))}
                />
              </div>
              <InlineText label="Suffix" value={suffix} onChange={setSuffix} />
              <p className="text-sm text-muted">
                First number:{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {writeBates(start, { prefix, suffix, digits })}
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <LookFields
              look={look}
              onChange={(change) => setLook({ ...look, ...change })}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineNumber
              label="From top or bottom"
              value={edge}
              unit="mm"
              min={0}
              max={100}
              onChange={setEdge}
            />
            <InlineNumber
              label="From the side"
              value={side}
              unit="mm"
              min={0}
              max={100}
              onChange={setSide}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineText
              label="Note on every page"
              value={note}
              onChange={setNote}
              placeholder="CONFIDENTIAL"
              className="w-44"
            />
            {note.trim() && (
              <InlineSelect
                label="at"
                value={noteSpot}
                options={SPOTS}
                onChange={setNoteSpot}
              />
            )}
          </div>
          {isTaken && (
            <StatusLine error="The note and the number are in the same place. Move one of them." />
          )}
          <InlineSelect
            label="Name new files by"
            value={naming}
            options={NAMINGS}
            onChange={setNaming}
          />
          <Checkbox
            label="Add a list of files and numbers (CSV)"
            checked={withIndex}
            onChange={(event) => setWithIndex(event.target.checked)}
          />
        </StampLayout>
      )}
      <PdfWarnings pdfs={opened} />
      <RunBar
        job="bates"
        input={input}
        label="Add Bates numbers"
        busyLabel="Numbering pages"
        zipName={`${safeName(prefix) || "bates"}-numbered.zip`}
        hint={
          waiting
            ? `${waiting.file.name} isn't ready yet.`
            : `${pluralize(total, "page")} in ${pluralize(opened.length, "file")}`
        }
      />
    </div>
  );
};

export default BatesNumbering;
