"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Download, FilePlus, Printer, Undo2 } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { addMonths, parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

import { fileName, undrawable } from "./characters";
import { findProblems } from "./checks";
import { BLANK_DRAFT, firstNumber, startNext } from "./draft";
import { DocumentEditor } from "./editor";
import { downloadPdf } from "./export";
import { DocumentSheet } from "./sheet";
import { forgetAll, isRemembering, loadDraft, saveDraft } from "./storage";
import { computeTotals } from "./totals";
import type { DocumentConfig, DocumentDraft, DocumentView } from "./types";
import { buildView, copyLabels } from "./view";

/** Reminders shown at once; the rest are counted. */
const MAX_PROBLEMS = 5;

const PANES = [
  { value: "edit", label: "Edit" },
  { value: "preview", label: "Preview" },
] as const;

/** Fills in today's date and a first number where they are blank. */
const withDefaults = (
  config: DocumentConfig,
  draft: DocumentDraft,
): DocumentDraft => {
  const today = todayIso();
  return {
    ...draft,
    date: draft.date || today,
    number: draft.number || firstNumber(config.prefix, today),
  };
};

/** Returns the example with dates around today, so it never looks years old. */
const datedExample = (config: DocumentConfig): DocumentDraft => {
  const today = todayIso();
  const nextMonth = toIsoDate(addMonths(parseDay(today) ?? 0, 1));
  return withDefaults(config, {
    ...config.example,
    date: today,
    dueDate: config.example.dueDate && nextMonth,
    number: "",
  });
};

/** Keeps a print-ready copy under <body>, where the print styles show it and hide everything else. */
const PrintCopies = ({
  view,
  copies,
}: {
  view: DocumentView;
  copies: readonly string[];
}) => {
  const title = fileName(view, "pdf").replace(/\.pdf$/, "");

  useEffect(() => {
    const pageTitle = document.title;
    /** Browsers suggest the page title as the file name when printing to PDF. */
    const before = () => {
      document.title = title;
    };
    /** Puts the page's own title back. */
    const after = () => {
      document.title = pageTitle;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [title]);

  return createPortal(
    <div className="print-only text-[9pt]">
      {copies.map((copy) => (
        <div key={copy} className="not-first:break-before-page">
          <DocumentSheet view={view} copy={copy} />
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

/** The form and the live document side by side, with downloading, printing and saving. */
const Workspace = ({
  config,
  hydrated,
}: {
  config: DocumentConfig;
  hydrated: boolean;
}) => {
  const [draft, setDraft] = useState<DocumentDraft>(() => {
    if (!hydrated) return config.example;
    const saved = loadDraft(config.slug);
    return saved ? withDefaults(config, saved) : datedExample(config);
  });
  const [previous, setPrevious] = useState<DocumentDraft>();
  const [remember, setRemember] = useState(() => hydrated && isRemembering());
  const [saveFailed, setSaveFailed] = useState(false);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  // Reading a picture takes a moment; its result must land on the newest draft, not the one it started from.
  const latest = useRef(draft);

  /** Puts a draft on screen and, when saving is on, in storage. */
  const replace = (next: DocumentDraft) => {
    latest.current = next;
    setDraft(next);
    if (!remember) return;
    // Saving may have been turned off in another tab.
    if (isRemembering()) setSaveFailed(!saveDraft(config.slug, next));
    else setRemember(false);
  };

  /** Swaps the whole document for another, keeping the old one for Undo. */
  const startOver = (next: DocumentDraft) => {
    setPrevious(draft);
    replace(next);
    setPane("edit");
  };

  /** Turns saving on or off; off deletes everything that was kept. */
  const toggleRemember = (on: boolean) => {
    setRemember(on);
    setSaveFailed(on && !saveDraft(config.slug, draft));
    if (!on) forgetAll();
  };

  const shown = useDeferredValue(draft);
  const view = useMemo(() => buildView(config, shown), [config, shown]);
  const copies = copyLabels(shown);
  const totals = useMemo(() => computeTotals(draft), [draft]);
  const problems = useMemo(
    () => findProblems(shown, config.noun),
    [shown, config.noun],
  );
  const foreign = useMemo(() => undrawable(view), [view]);
  const isExample = draft.seller.name === config.example.seller.name;

  /** Builds and saves the PDF, reporting a failure instead of doing nothing. */
  const download = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await downloadPdf(buildView(config, draft), copyLabels(draft));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  /** Switches to the preview and scrolls up to it, for small screens. */
  const showPreview = () => {
    setPane("preview");
    topRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={topRef} className="scroll-mt-24 space-y-5">
      {hydrated && <PrintCopies view={view} copies={copies} />}

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={download} disabled={busy || foreign.length > 0}>
          <Download aria-hidden="true" />
          {busy ? "Making PDF…" : "Download PDF"}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print
        </Button>
        <Button
          variant={isExample ? "secondary" : "ghost"}
          onClick={() =>
            startOver(
              withDefaults(
                config,
                isExample
                  ? { ...BLANK_DRAFT, mode: draft.mode }
                  : startNext(draft, todayIso()),
              ),
            )
          }
        >
          {isExample ? (
            <FilePlus aria-hidden="true" />
          ) : (
            <ArrowRight aria-hidden="true" />
          )}
          {isExample ? `Start my ${config.noun}` : `Next ${config.noun}`}
        </Button>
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
          This is an example with made-up details. Press Start my {config.noun}{" "}
          for a blank one.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:gap-8">
        <div className={cn("space-y-5", pane !== "edit" && "max-xl:hidden")}>
          <DocumentEditor
            config={config}
            draft={draft}
            totals={totals}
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
            {/* Sizes follow the sheet's width, so the preview is a scaled A4 page: 12px text on a 794px sheet. */}
            <div className="@container min-w-136 xl:min-w-0">
              <div className="min-h-[141.4cqw] bg-white p-[6.7cqw] text-[1.511cqw]">
                <DocumentSheet view={view} copy={copies[0]} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** A complete document generator for one kind of document. Starts again once hydrated, with today's date and anything saved. */
export const DocumentGenerator = ({ config }: { config: DocumentConfig }) => {
  const hydrated = useHydrated();
  return (
    <Workspace key={String(hydrated)} config={config} hydrated={hydrated} />
  );
};
