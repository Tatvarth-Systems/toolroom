"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight, ChevronsUpDown, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { formatCount } from "@/tools/data/_table/format";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { NoteList } from "../_kit/note-list";
import type { Piece, Row, Side } from "./logic";

/** Loads the diff library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const VIEWS = [
  { value: "split", label: "Side by side" },
  { value: "inline", label: "Inline" },
] as const;
type View = (typeof VIEWS)[number]["value"];

const SAMPLE_LEFT = `Delivery terms
Orders are sent within 5 working days.
Delivery is free above ₹2,000.
Returns are accepted for 14 days.
Contact: help@example.com
`;
const SAMPLE_RIGHT = `Delivery terms
Orders are sent within 3 working days.
Delivery is free above ₹1,500.
Returns are accepted for 14 days.
Gift wrapping is available.
Contact: help@example.com
`;
/** Rows drawn at most; more would make the page slow. */
const MAX_ROWS = 3000;

const TONES = {
  removed: { line: "bg-danger/10", word: "bg-danger/25", sign: "−" },
  added: { line: "bg-success/10", word: "bg-success/25", sign: "+" },
  same: { line: "", word: "", sign: "" },
} as const;
type Tone = keyof typeof TONES;

/** Writes the pieces of a line with the changed ones highlighted. */
const Pieces = ({ pieces, tone }: { pieces: readonly Piece[]; tone: Tone }) =>
  pieces.map(({ text, changed }, index) =>
    changed ? (
      <span key={index} className={cn("rounded-sm", TONES[tone].word)}>
        {text}
      </span>
    ) : (
      text
    ),
  );

const NUMBER_CELL =
  "w-10 min-w-10 border-r border-border px-2 text-right text-muted select-none";
const TEXT_CELL = "px-2 break-words whitespace-pre-wrap";

/** One side of a row: line number, sign and text. */
const SideCells = ({ side, tone }: { side?: Side; tone: Tone }) => (
  <>
    <td className={cn(NUMBER_CELL, side && TONES[tone].line)}>
      {side?.number}
    </td>
    <td
      className={cn(
        TEXT_CELL,
        "w-1/2",
        side ? TONES[tone].line : "bg-surface-muted/60",
      )}
    >
      {side && (
        <>
          {tone !== "same" && (
            <span className="sr-only">
              {tone === "removed" ? "Removed: " : "Added: "}
            </span>
          )}
          <Pieces pieces={side.pieces} tone={tone} />
        </>
      )}
    </td>
  </>
);

/** One line of the inline view, with both line numbers and a sign. */
const InlineLine = ({
  side,
  tone,
  left,
  right,
}: {
  side: Side;
  tone: Tone;
  left?: number;
  right?: number;
}) => (
  <tr className={TONES[tone].line}>
    <td className={NUMBER_CELL}>{left}</td>
    <td className={NUMBER_CELL}>{right}</td>
    <td className="w-5 pl-2 text-muted">{TONES[tone].sign}</td>
    <td className={TEXT_CELL}>
      <Pieces pieces={side.pieces} tone={tone} />
    </td>
  </tr>
);

/** Draws a run of rows; in the inline view, all removed lines of a run come before the added ones. */
const Rows = ({ rows, view }: { rows: readonly Row[]; view: View }) => {
  if (view === "split")
    return rows.map((row, index) => (
      <tr key={index} className="align-top">
        <SideCells
          side={row.left}
          tone={row.type === "same" ? "same" : "removed"}
        />
        <SideCells
          side={row.right}
          tone={row.type === "same" ? "same" : "added"}
        />
      </tr>
    ));
  const lines: { side: Side; tone: Tone; left?: number; right?: number }[] = [];
  let waiting: typeof lines = [];
  for (const { type, left, right } of rows) {
    if (type === "same") {
      lines.push(...waiting, {
        side: right!,
        tone: "same",
        left: left!.number,
        right: right!.number,
      });
      waiting = [];
      continue;
    }
    if (left) lines.push({ side: left, tone: "removed", left: left.number });
    if (right)
      waiting.push({ side: right, tone: "added", right: right.number });
  }
  return [...lines, ...waiting].map((line, index) => (
    <InlineLine key={index} {...line} />
  ));
};

/** Text comparison with word highlights, two views and a patch download. */
const DiffChecker = () => {
  const left = useDataSource();
  const right = useDataSource();
  const [view, setView] = useState<View>("split");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreSpaces, setIgnoreSpaces] = useState(false);
  const [fold, setFold] = useState(true);
  /** Folded parts the visitor opened, by their first row. */
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());

  const logic = useBrowserModule(loadLogic);
  const before = useDeferredValue(left.text);
  const after = useDeferredValue(right.text);
  const ready = Boolean(logic && (before || after));
  const result = useMemo(
    () =>
      logic && (before || after)
        ? logic.compareTexts(before, after, { ignoreCase, ignoreSpaces })
        : undefined,
    [logic, before, after, ignoreCase, ignoreSpaces],
  );
  const sections = useMemo(
    () =>
      logic && result
        ? logic.foldRows(
            result.rows.slice(0, MAX_ROWS),
            fold ? 3 : result.rows.length,
          )
        : [],
    [logic, result, fold],
  );
  const same = result && !result.added && !result.removed;

  /** Saves the differences as a patch file. */
  const savePatch = () => {
    const patch = logic?.writePatch(
      before,
      after,
      left.file?.name ?? "original.txt",
    );
    if (patch) downloadText(patch, "changes.patch", "text/x-diff");
  };

  return (
    <div className="space-y-5">
      <OptionBar>
        <SegmentedControl
          label="View"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        <Checkbox
          label="Ignore spacing"
          checked={ignoreSpaces}
          onChange={(event) => setIgnoreSpaces(event.target.checked)}
        />
        <Checkbox
          label="Ignore capitals"
          checked={ignoreCase}
          onChange={(event) => setIgnoreCase(event.target.checked)}
        />
        <Checkbox
          label="Fold equal lines"
          checked={fold}
          onChange={(event) => setFold(event.target.checked)}
        />
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          disabled={!left.text && !right.text}
          onClick={() => {
            const text = left.text;
            left.setText(right.text);
            right.setText(text);
          }}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap sides
        </Button>
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={left}
          label="Original"
          accept="text/*,.txt,.md,.json,.js,.ts,.css,.html,.xml,.yaml,.yml,.csv,.log"
          placeholder="Paste the first version or drop a file"
          sample={SAMPLE_LEFT}
          compact
        />
        <DataInput
          source={right}
          label="Changed"
          accept="text/*,.txt,.md,.json,.js,.ts,.css,.html,.xml,.yaml,.yml,.csv,.log"
          placeholder="Paste the second version or drop a file"
          sample={SAMPLE_RIGHT}
          compact
        />
      </div>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <p role="status" className="text-sm font-medium">
          {ready &&
            (!result ? (
              <span className="text-danger">
                These texts are too large and too different to compare here.
              </span>
            ) : same ? (
              <span className="text-success">
                {ignoreCase || ignoreSpaces || result.notes.length
                  ? "No differences in the lines"
                  : "Both texts are identical"}
              </span>
            ) : (
              <>
                <span className="text-success">
                  {formatCount(result.added)} added
                </span>
                {" · "}
                <span className="text-danger">
                  {formatCount(result.removed)} removed
                </span>
              </>
            ))}
        </p>
        {result && !same && (
          <Button
            variant="secondary"
            size="sm"
            className="ml-auto"
            onClick={savePatch}
          >
            <Download aria-hidden="true" />
            Save as patch
          </Button>
        )}
      </div>
      <NoteList notes={result?.notes ?? []} />

      {result && !same && (
        <div className="relative overflow-x-auto rounded-lg border border-border">
          <table
            className={cn(
              "w-full table-fixed font-mono text-[13px] leading-6",
              view === "split" && "min-w-2xl",
            )}
          >
            <caption className="sr-only">Differences between the texts</caption>
            <colgroup>
              {view === "split" ? (
                <>
                  <col className="w-12" />
                  <col />
                  <col className="w-12" />
                  <col />
                </>
              ) : (
                <>
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-5" />
                  <col />
                </>
              )}
            </colgroup>
            {sections.map((section) => (
              <tbody key={section.start}>
                {section.type === "rows" ? (
                  <Rows rows={section.rows} view={view} />
                ) : opened.has(section.start) ? (
                  <Rows
                    rows={result.rows.slice(
                      section.start,
                      section.start + section.count,
                    )}
                    view={view}
                  />
                ) : (
                  <tr>
                    <td colSpan={4} className="bg-surface-muted p-0">
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center gap-2 px-3 py-1 font-sans text-xs text-muted hover:text-foreground"
                        onClick={() =>
                          setOpened((current) =>
                            new Set(current).add(section.start),
                          )
                        }
                      >
                        <ChevronsUpDown
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        Show {formatCount(section.count)} equal lines
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            ))}
          </table>
        </div>
      )}
      {result && !same && result.rows.length > MAX_ROWS && (
        <p className="text-xs text-muted">
          Showing the first {formatCount(MAX_ROWS)} rows. The patch has all
          changes.
        </p>
      )}
    </div>
  );
};

export default DiffChecker;
