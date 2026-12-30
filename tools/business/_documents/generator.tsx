"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Download,
  FileCode2,
  FilePlus,
  Printer,
  Undo2,
} from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { todayIso } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { cn } from "@/lib/utils";

import { fileName, undrawable } from "./characters";
import { downloadPdf } from "./export";
import { clearHandover, handOver, peekHandover } from "./handoff";
import type { DocumentKind } from "./kind";
import { DocumentSheet, DocumentStack } from "./sheet";
import { forgetAll, isRemembering, loadSaved, saveDraft } from "./storage";
import type { BaseDraft, DocumentView } from "./types";

/** Reminders shown at once; the rest are counted. */
const MAX_PROBLEMS = 5;

const PANES = [
  { value: "edit", label: "Edit" },
  { value: "preview", label: "Preview" },
] as const;

/** Draws one copy of everything in the file: a single document, or several sharing pages. */
const Pages = ({
  views,
  copy,
}: {
  views: readonly DocumentView[];
  copy: string;
}) =>
  views.length > 1 ? (
    <DocumentStack views={views} copy={copy} />
  ) : (
    <DocumentSheet view={views[0]} copy={copy} />
  );

/** Lists the documents a draft makes; most kinds make one. */
const viewsOf = <D extends BaseDraft>(
  kind: DocumentKind<D>,
  draft: D,
): readonly DocumentView[] => kind.pages?.(draft) ?? [kind.view(draft)];

/** Keeps a print-ready copy under <body>, where the print styles show it and hide everything else. */
const PrintCopies = ({
  views,
  copies,
}: {
  views: readonly DocumentView[];
  copies: readonly string[];
}) => {
  usePrintTitle(fileName(views[0], "pdf").replace(/\.pdf$/, ""));

  return createPortal(
    <div
      className={cn(
        "print-only text-[9pt]",
        views[0].paper === "letter" && "print-letter",
      )}
    >
      {copies.map((copy) => (
        <div key={copy} className="not-first:break-before-page">
          <Pages views={views} copy={copy} />
        </div>
      ))}
    </div>,
    document.body,
  );
};

/** Lists what is still missing, without blocking anything. */
const Problems = ({ problems }: { problems: readonly string[] }) =>
  problems.length > 0 && (
    <div className="rounded-card border border-border bg-warning-soft px-4 py-3 text-sm">
      <p className="font-medium">Before you send it</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {problems.slice(0, MAX_PROBLEMS).map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
      {problems.length > MAX_PROBLEMS && (
        <p className="mt-1 text-muted">
          and {problems.length - MAX_PROBLEMS} more
        </p>
      )}
    </div>
  );

/** Picks what to open with: a document handed over by another tool, the saved one, or the example. */
const openWith = <D extends BaseDraft>(
  kind: DocumentKind<D>,
): { draft: D; previous?: D; handed: boolean } => {
  const today = todayIso();
  const saved = kind.restore(loadSaved(kind.slug, kind.ownDetails), today);
  const handed = kind.restore(peekHandover(kind.slug), today);
  return handed
    ? { draft: handed, previous: saved, handed: true }
    : { draft: saved ?? kind.dateExample(today), handed: false };
};

/** The form and the live document side by side, with downloading, printing and saving. */
const Workspace = <D extends BaseDraft>({
  kind,
  hydrated,
}: {
  kind: DocumentKind<D>;
  hydrated: boolean;
}) => {
  const router = useRouter();
  const [opened] = useState(() =>
    hydrated
      ? openWith(kind)
      : { draft: kind.example, previous: undefined, handed: false },
  );
  const [draft, setDraft] = useState<D>(opened.draft);
  const [previous, setPrevious] = useState<D | undefined>(opened.previous);
  const [remember, setRemember] = useState(() => hydrated && isRemembering());
  const [saveFailed, setSaveFailed] = useState(false);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  // Reading a picture takes a moment; its result must land on the newest draft, not the one it started from.
  const latest = useRef(draft);

  /** Puts a draft on screen and, when saving is on, in storage. */
  const replace = (next: D) => {
    latest.current = next;
    setDraft(next);
    if (!remember) return;
    // Saving may have been turned off in another tab.
    if (isRemembering())
      setSaveFailed(!saveDraft(kind.slug, next, kind.ownDetails));
    else setRemember(false);
  };

  /** Swaps the whole document for another, keeping the old one for Undo. */
  const startOver = (next: D) => {
    setPrevious(draft);
    replace(next);
    setPane("edit");
  };

  /** Turns saving on or off; off deletes everything that was kept. */
  const toggleRemember = (on: boolean) => {
    setRemember(on);
    setSaveFailed(on && !saveDraft(kind.slug, draft, kind.ownDetails));
    if (!on) forgetAll();
  };

  const shown = useDeferredValue(draft);
  const views = useMemo(() => viewsOf(kind, shown), [kind, shown]);
  const copies = kind.copies(shown);
  const problems = useMemo(() => kind.problems(shown), [kind, shown]);
  const foreign = useMemo(
    () => [...new Set(views.flatMap(undrawable))],
    [views],
  );
  const isExample = draft.seller.name === kind.example.seller.name;
  const { dataFile } = kind;

  /** Builds and saves the PDF, reporting a failure instead of doing nothing. */
  const download = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await downloadPdf(viewsOf(kind, draft), kind.copies(draft));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  // A handed-over draft is on screen now: keep it if saving is on, and let nothing else pick it up.
  useEffect(() => {
    if (!opened.handed) return;
    if (isRemembering()) saveDraft(kind.slug, opened.draft, kind.ownDetails);
    clearHandover(kind.slug);
  }, [kind.slug, kind.ownDetails, opened]);

  /** Switches to the preview and scrolls up to it, for small screens. */
  const showPreview = () => {
    setPane("preview");
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-5">
      {hydrated && <PrintCopies views={views} copies={copies} />}

      <div className="flex flex-wrap items-center gap-2">
        {dataFile && (
          <Button
            disabled={!isExample && problems.length > 0}
            onClick={() => {
              const { name, text } = dataFile.build(draft);
              downloadText(text, name, dataFile.type);
            }}
          >
            <FileCode2 aria-hidden="true" />
            {dataFile.label}
          </Button>
        )}
        <Button
          variant={dataFile ? "secondary" : "primary"}
          onClick={download}
          disabled={busy || foreign.length > 0}
        >
          <Download aria-hidden="true" />
          {busy ? "Making PDF…" : (dataFile?.pdfLabel ?? "Download PDF")}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print
        </Button>
        {isExample ? (
          <Button
            variant="secondary"
            onClick={() => startOver(kind.start(draft, todayIso()))}
          >
            <FilePlus aria-hidden="true" />
            Start my {kind.noun}
          </Button>
        ) : (
          kind.next.map(({ label, build }) => (
            <Button
              key={label}
              variant="ghost"
              onClick={() => startOver(build(draft, todayIso()))}
            >
              <ArrowRight aria-hidden="true" />
              {label}
            </Button>
          ))
        )}
        {previous && (
          <Button
            variant="ghost"
            onClick={() => {
              replace(previous);
              setPrevious(undefined);
            }}
          >
            <Undo2 aria-hidden="true" />
            Undo
          </Button>
        )}
        <SegmentedControl
          label="View"
          options={PANES}
          value={pane}
          onChange={setPane}
          className="ml-auto xl:hidden"
        />
      </div>

      {failed && (
        <p role="alert" className="text-sm text-danger">
          The PDF couldn’t be made. Check your connection and try again, or use
          Print and choose Save as PDF.
        </p>
      )}
      {foreign.length > 0 && (
        <p role="status" className="text-sm text-warning">
          The PDF font can’t draw {foreign.slice(0, 5).join(" ")}
          {foreign.length > 5 && " and some other letters"}. Press Print and
          choose Save as PDF instead. That uses the fonts on your device.
        </p>
      )}
      {isExample && (
        <p className="text-sm text-muted">
          This is an example with made-up details. Press Start my {kind.noun}{" "}
          for a blank one.
        </p>
      )}

      {!isExample && dataFile && problems.length > 0 && (
        <p role="status" className="text-sm text-warning">
          {dataFile.label} works once{" "}
          {problems.length === 1
            ? "this is fixed"
            : `these ${problems.length} points are fixed`}
          : {problems[0]}
          {problems.length > 1 && " The preview lists the others."}
        </p>
      )}

      {!isExample && kind.conversions && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Use these details to:</span>
          {kind.conversions.map((conversion) => (
            <Button
              key={conversion.slug}
              variant="secondary"
              size="sm"
              onClick={() => {
                handOver(
                  conversion.slug,
                  conversion.convert(draft, todayIso()),
                );
                router.push(`/tools/${conversion.slug}`);
              }}
            >
              {conversion.label}
            </Button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:gap-8">
        <div className={cn("space-y-5", pane !== "edit" && "max-xl:hidden")}>
          <kind.Editor
            draft={draft}
            onChange={(patch) => replace({ ...latest.current, ...patch })}
          />
          <div className="space-y-1">
            <Checkbox
              label="Remember on this device"
              checked={remember}
              disabled={!hydrated}
              onChange={(event) => toggleRemember(event.target.checked)}
            />
            <p
              className={cn(
                "text-xs leading-relaxed",
                saveFailed ? "text-danger" : "text-muted",
              )}
            >
              {saveFailed
                ? "Your browser wouldn’t save this. Its storage may be full or turned off."
                : kind.ownDetails
                  ? "Keeps this draft, with the names and details in it, in this browser only. Turn it off to delete everything the document tools saved. Leave it off on a shared computer."
                  : "Keeps your business details, logo and this draft in this browser only. Turn it off to delete them. Leave it off on a shared computer."}
            </p>
          </div>
          <Button
            variant="secondary"
            className="xl:hidden"
            onClick={showPreview}
          >
            See the preview
          </Button>
        </div>

        <div
          className={cn(
            "space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:self-start xl:overflow-y-auto",
            pane !== "preview" && "max-xl:hidden",
          )}
        >
          {!isExample && <Problems problems={problems} />}
          <div
            role="region"
            aria-label="Preview"
            tabIndex={0}
            className="overflow-x-auto rounded-card border border-border-strong"
          >
            {/* Sizes follow the sheet's width, so the preview is a scaled page: 9pt text on 595pt of A4 or 612pt of Letter. */}
            <div className="@container min-w-136 xl:min-w-0">
              <div
                className={cn(
                  "bg-white",
                  views[0].paper === "letter"
                    ? "min-h-[129.4cqw] p-[6.5cqw] text-[1.471cqw]"
                    : "min-h-[141.4cqw] p-[6.7cqw] text-[1.511cqw]",
                )}
              >
                <Pages views={views} copy={copies[0]} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** A complete document generator for one kind of document. Starts again once hydrated, with today's date and anything saved. */
export const DocumentGenerator = <D extends BaseDraft>({
  kind,
}: {
  kind: DocumentKind<D>;
}) => {
  const hydrated = useHydrated();
  return <Workspace key={String(hydrated)} kind={kind} hydrated={hydrated} />;
};
