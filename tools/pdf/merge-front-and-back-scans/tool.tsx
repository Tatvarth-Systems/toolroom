"use client";

import { useMemo, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";

import { FileNameField, pdfName } from "../_kit/file-name-field";
import { PageGrid } from "../_kit/page-grid";
import { EntryGate, PdfDrop, PdfWarnings } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import { makeSampleFiles, usePdfs, type PdfsState } from "../_kit/use-pdfs";
import { halvesOfFile, picksOf, weaveSides, type Side } from "./logic";

const MODES = [
  { value: "two", label: "Two files" },
  { value: "one", label: "One file, fronts then backs" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Place for one of the files, with what it holds once it is open. */
const Slot = ({ pdfs, title }: { pdfs: PdfsState; title: string }) => {
  const [entry] = pdfs.entries;
  const pdf = openOf(pdfs);
  return (
    <div className="min-w-0 space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {pdf ? (
        <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
          <p className="min-w-0 flex-1">
            <span className="block truncate font-medium">{pdf.name}</span>
            <span className="block text-xs text-muted">
              {pluralize(pdf.sizes.length, "page")}
            </span>
          </p>
          <Button variant="ghost" size="sm" onClick={pdfs.clear}>
            <RefreshCw aria-hidden="true" />
            Another file
          </Button>
        </div>
      ) : (
        <>
          {entry && <EntryGate entry={entry} pdfs={pdfs} />}
          {(!entry || entry.state === "failed") && (
            <PdfDrop pdfs={pdfs} title="Drop the PDF here" compact />
          )}
        </>
      )}
    </div>
  );
};

/** Gives the file of a slot when it is ready. */
const openOf = ({ entries: [entry] }: PdfsState): OpenPdf | undefined =>
  entry?.state === "open" ? entry.pdf : undefined;

/** Lists the pages of a whole file. */
const pagesOf = (source: number, pdf: OpenPdf): Side[] =>
  pdf.sizes.map((_, page) => ({ source, page }));

/** Order, preview and saving once the files are there. */
const Weaver = ({ files }: { files: readonly OpenPdf[] }) => {
  const [isReversed, setIsReversed] = useState(true);
  const [turnBacks, setTurnBacks] = useState(false);
  const [dropped, setDropped] = useState<ReadonlySet<string>>(new Set());
  const [name, setName] = useState("two-sided-scan");
  const [first, second] = files;

  const { sides, single, backs } = useMemo(() => {
    const halves = second
      ? { fronts: pagesOf(0, first), backs: pagesOf(1, second) }
      : halvesOfFile(first.sizes.length);
    return {
      ...weaveSides(halves.fronts, halves.backs, isReversed),
      backs: new Set(halves.backs),
    };
  }, [first, second, isReversed]);

  const items = useMemo(
    () =>
      sides.map((side, index) => ({
        key: `${side.source}-${side.page}`,
        page: side.page,
        document: files[side.source].document,
        turn: turnBacks && backs.has(side) ? 180 : 0,
        label: `${index + 1} · ${backs.has(side) ? "back" : "front"}`,
      })),
    [sides, files, turnBacks, backs],
  );
  const kept = useMemo(
    () => sides.filter(({ source, page }) => !dropped.has(`${source}-${page}`)),
    [sides, dropped],
  );
  const input = useMemo(
    () =>
      kept.length
        ? {
            sources: files.map(({ file, password }) => ({ file, password })),
            picks: picksOf(kept, (side) => backs.has(side), turnBacks),
            name: pdfName(name, "two-sided-scan"),
          }
        : null,
    [files, kept, backs, turnBacks, name],
  );

  return (
    <div className="space-y-4">
      <PdfWarnings pdfs={files} />
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox
          label="Backs were scanned from the last page to the first"
          checked={isReversed}
          onChange={(event) => setIsReversed(event.target.checked)}
        />
        <Checkbox
          label="Turn backs upside down"
          checked={turnBacks}
          onChange={(event) => setTurnBacks(event.target.checked)}
        />
      </div>
      {single > 0 && (
        <StatusLine
          error={`${second ? "One file has" : "One half has"} ${pluralize(single, "page")} more than the other, so sides may be paired wrongly. A page that was pulled in twice or skipped is the usual reason.`}
        />
      )}
      <p className="text-sm text-muted">
        Check that each back follows its front. Click a page to leave it out,
        such as an empty back.
      </p>
      <PageGrid
        document={first.document}
        items={items}
        selected={dropped}
        onSelect={setDropped}
        tone={({ key }) => (dropped.has(key) ? "drop" : "plain")}
        label="Pages in their new order"
      />
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="combine"
        input={input}
        label="Save two-sided PDF"
        busyLabel="Putting pages in order"
        hint={pluralize(kept.length, "page")}
      />
    </div>
  );
};

/** Merge front and back scans: puts the two runs of a one-sided scanner in order. */
const MergeFrontAndBackScans = () => {
  const [mode, setMode] = useState<Mode>("two");
  const [sampleFailed, setSampleFailed] = useState(false);
  const fronts = usePdfs();
  const backs = usePdfs();
  const [front, back] = [openOf(fronts), openOf(backs)];
  const files = useMemo(() => {
    if (mode === "one") return front && [front];
    return front && back && [front, back];
  }, [mode, front, back]);
  const isEmpty = !fronts.entries.length && !backs.entries.length;

  /** Fills both places with sample scans. */
  const openSample = async () => {
    try {
      const [first, second] = await makeSampleFiles("sides");
      setMode("two");
      fronts.add([first], true);
      backs.add([second], true);
    } catch {
      setSampleFailed(true);
    }
  };

  return (
    <div className="space-y-4">
      <SegmentedControl
        label="What the scanner gave you"
        options={MODES}
        value={mode}
        onChange={setMode}
        className="max-w-full flex-wrap"
      />
      <div className={mode === "two" ? "grid gap-4 md:grid-cols-2" : ""}>
        <Slot
          pdfs={fronts}
          title={mode === "two" ? "Front sides" : "All fronts, then all backs"}
        />
        {mode === "two" && <Slot pdfs={backs} title="Back sides" />}
      </div>
      {isEmpty && (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => void openSample()}>
            <Sparkles aria-hidden="true" />
            Try it with sample files
          </Button>
        </div>
      )}
      {sampleFailed && (
        <StatusLine error="The sample couldn't be made. Reload the page and try again." />
      )}
      {files && (
        <Weaver key={files.map(({ id }) => id).join("-")} files={files} />
      )}
    </div>
  );
};

export default MergeFrontAndBackScans;
