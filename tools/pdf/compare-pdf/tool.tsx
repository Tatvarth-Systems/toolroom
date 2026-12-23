"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { OptionBar, StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { AutoTask } from "../_kit/auto-task";
import { EntryGate } from "../_kit/pdf-input";
import { JobProgress } from "../_kit/run-bar";
import { Thumbnail } from "../_kit/thumbnail";
import type { OpenPdf } from "../_kit/types";
import {
  makeSampleFiles,
  usePdfs,
  type Entry,
  type PdfsState,
} from "../_kit/use-pdfs";
import { useTask } from "../_kit/use-task";
import { LookView } from "./look-view";
import { comparePictures, compareTexts, type TextResult } from "./run";
import { TextView } from "./text-view";

const MODES = [
  { value: "text", label: "Text" },
  { value: "looks", label: "Appearance" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Place for one of the two files: a box to drop it on, then its first page and name. */
const Slot = ({
  title,
  pdfs,
  onFiles,
}: {
  title: string;
  pdfs: PdfsState;
  onFiles: (files: readonly File[]) => void;
}) => {
  const [entry] = pdfs.entries;
  if (!entry || entry.state === "failed")
    return (
      <div className="space-y-2">
        <FileDrop
          accept=".pdf,application/pdf"
          multiple
          onFiles={onFiles}
          title={title}
          hint="It stays on this device."
          className="py-8"
        />
        {entry && <EntryGate entry={entry} pdfs={pdfs} readOnly />}
      </div>
    );
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-2">
      {entry.state === "open" ? (
        <>
          <Thumbnail
            document={entry.pdf.document}
            page={0}
            className="size-14 shrink-0 p-0"
          />
          <div className="min-w-0 flex-1 text-sm">
            <p className="text-xs text-muted">{title}</p>
            <p className="truncate font-medium">{entry.pdf.name}</p>
            <p className="text-muted">
              {pluralize(entry.pdf.sizes.length, "page")}
            </p>
          </div>
        </>
      ) : (
        <div className="min-w-0 flex-1">
          <EntryGate entry={entry} pdfs={pdfs} readOnly />
        </div>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="self-start"
        aria-label={`Choose another file for ${title.toLowerCase()}`}
        title="Another file"
        onClick={pdfs.clear}
      >
        <RefreshCw aria-hidden="true" />
      </Button>
    </div>
  );
};

/** Compares the pictures of the pages that belong together. */
const Looks = ({
  before,
  after,
  result,
}: {
  before: OpenPdf;
  after: OpenPdf;
  result: TextResult;
}) => {
  const input = useMemo(
    () => ({ before, after, pairs: result.pairs }),
    [before, after, result.pairs],
  );
  return (
    <AutoTask task={comparePictures} input={input} label="Comparing pages">
      {(found) => <LookView before={before} after={after} found={found} />}
    </AutoTask>
  );
};

/** Compares two opened files, by their words and by their looks. */
const Comparer = ({ before, after }: { before: OpenPdf; after: OpenPdf }) => {
  const [mode, setMode] = useState<Mode>();
  const [hasLooked, setHasLooked] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [dropPageNumbers, setDropPageNumbers] = useState(true);
  const input = useMemo(
    () => ({ before, after, ignoreCase, dropPageNumbers }),
    [before, after, ignoreCase, dropPageNumbers],
  );
  const { run, cancel, read } = useTask(compareTexts);
  useEffect(() => {
    void run(input);
  }, [run, input]);
  const { output: result, error, busy, progress } = read(input);
  const isBare = {
    before: result?.before.length === 0,
    after: result?.after.length === 0,
  };
  const shown = mode ?? (isBare.before || isBare.after ? "looks" : "text");
  const showsLooks = shown === "looks" || hasLooked;
  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="What to compare"
          options={MODES}
          value={shown}
          onChange={(next) => {
            setMode(next);
            if (next === "looks") setHasLooked(true);
          }}
        />
        {shown === "text" && (
          <>
            <Checkbox
              label="Ignore capital letters"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            <Checkbox
              label="Ignore page numbers"
              checked={dropPageNumbers}
              onChange={(event) => setDropPageNumbers(event.target.checked)}
            />
          </>
        )}
      </OptionBar>
      {(isBare.before || isBare.after) && (
        <p className="text-sm text-warning">
          {isBare.before && isBare.after
            ? "Neither file has text that can be read. They are most likely scans, so only their appearance can be compared."
            : `The ${isBare.before ? "old" : "new"} file has no text that can be read. It is most likely a scan, so compare the appearance.`}
        </p>
      )}
      {error && <StatusLine error={error} />}
      {busy && (
        <JobProgress
          label="Comparing the text"
          progress={progress}
          onCancel={cancel}
        />
      )}
      {!busy && !error && !result && (
        <Button variant="secondary" size="sm" onClick={() => void run(input)}>
          Compare again
        </Button>
      )}
      {result && shown === "text" && (
        <TextView before={before} after={after} result={result} />
      )}
      {result && showsLooks && (
        // Stays once it was opened, since comparing pictures takes a while.
        <div hidden={shown !== "looks"}>
          <Looks before={before} after={after} result={result} />
        </div>
      )}
    </div>
  );
};

/** Gives the file of a slot once it can be used. */
const opened = (entry?: Entry): OpenPdf | undefined =>
  entry?.state === "open" ? entry.pdf : undefined;

/** Compare PDF: finds differences between two versions of a document. */
const ComparePdf = () => {
  const before = usePdfs();
  const after = usePdfs();
  const [error, setError] = useState("");
  const [isTurned, setIsTurned] = useState(false);
  const [first, second] = isTurned ? [after, before] : [before, after];
  const isEmpty = !before.entries.length && !after.entries.length;
  const [old, fresh] = [opened(first.entries[0]), opened(second.entries[0])];

  /** Puts files into a slot. A second one goes into the other. */
  const add = (own: PdfsState) => (files: readonly File[]) => {
    if (files.length > 1) {
      first.add([files[0]]);
      second.add([files[1]]);
    } else own.add(files);
  };
  /** Opens two versions of a made-up agreement. */
  const openSample = async () => {
    setError("");
    try {
      const [a, b] = await makeSampleFiles("versions");
      first.add([a], true);
      second.add([b], true);
    } catch {
      setError("The samples couldn't be made. Reload the page and try again.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Slot title="Old version" pdfs={first} onFiles={add(first)} />
        <Slot title="New version" pdfs={second} onFiles={add(second)} />
      </div>
      {isEmpty ? (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={() => void openSample()}>
            <Sparkles aria-hidden="true" />
            Try it with sample files
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsTurned(!isTurned)}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap old and new
        </Button>
      )}
      {error && <StatusLine error={error} />}
      {old && fresh && (
        <Comparer key={`${old.id} ${fresh.id}`} before={old} after={fresh} />
      )}
    </div>
  );
};

export default ComparePdf;
