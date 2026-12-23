"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toCsv } from "@/lib/csv";
import { downloadBlob } from "@/lib/download";
import { cn, pluralize } from "@/lib/utils";

import { stem } from "../_kit/file-name";
import type { OpenPdf } from "../_kit/types";
import {
  changeRows,
  KIND_LABELS,
  kindOf,
  pagesOfChange,
  type ChangeKind,
} from "./changes";
import type { PagePair } from "./logic";
import { PageView, type Highlight } from "./page-view";
import type { TextResult } from "./run";
import { joinBoxes, joinWords } from "./words";

/** Most changes listed one by one. The table to download has all of them. */
const LISTED = 300;

/** Longest text shown in the list. */
const LONGEST = 220;

const COLORS: Record<ChangeKind, string> = {
  added: "bg-emerald-500",
  removed: "bg-red-500",
  changed: "bg-amber-400",
};

/** Shortens a long text. */
const shorten = (text: string): string =>
  text.length > LONGEST ? `${text.slice(0, LONGEST)}…` : text;

/** Counts the changes of each kind, e.g. "3 changed, 1 added". */
const countKinds = (kinds: readonly ChangeKind[]): string =>
  (["changed", "added", "removed"] as const)
    .map((kind) => [kinds.filter((other) => other === kind).length, kind])
    .filter(([count]) => count)
    .map(([count, kind]) => `${count} ${kind}`)
    .join(", ");

/** Shows what differs in the words: on the pages and as a list. */
export const TextView = ({
  before,
  after,
  result,
}: {
  before: OpenPdf;
  after: OpenPdf;
  result: TextResult;
}) => {
  const { changes, pairs } = result;
  const [current, setCurrent] = useState(0);
  const [pages, setPages] = useState<PagePair>(() =>
    changes.length
      ? pagesOfChange(changes[0], result.before, result.after)
      : (pairs[0] ?? {}),
  );
  const list = useRef<HTMLOListElement>(null);
  const places = useMemo(
    () =>
      changes.map((change) => ({
        kind: kindOf(change),
        before: result.before.slice(...change.before),
        after: result.after.slice(...change.after),
      })),
    [changes, result],
  );

  /** Goes to a change and turns both files to its pages. */
  const goTo = (index: number) => {
    setCurrent(index);
    setPages(pagesOfChange(changes[index], result.before, result.after));
  };
  useEffect(() => {
    // Only the list scrolls; the page stays where the visitor put it.
    const box = list.current;
    const row = box?.children[current] as HTMLElement | undefined;
    if (!box || !row) return;
    const top = row.offsetTop - box.offsetTop;
    if (
      top < box.scrollTop ||
      top + row.offsetHeight > box.scrollTop + box.clientHeight
    )
      box.scrollTop = top - box.clientHeight / 3;
  }, [current]);

  /** Lists the highlights of a page. */
  const marksOn = (side: "before" | "after"): Highlight[] =>
    places.flatMap((place, index) =>
      joinBoxes(place[side].filter(({ page }) => page === pages[side])).map(
        (box) => ({ box, tone: place.kind, isCurrent: index === current }),
      ),
    );
  /** Saves the list of changes. */
  const save = () =>
    downloadBlob(
      new Blob(
        [`\ufeff${toCsv(changeRows(changes, result.before, result.after))}`],
        { type: "text/csv" },
      ),
      `${stem(after.name)}-changes.csv`,
    );

  const lonely = {
    before: pairs.filter((pair) => pair.after === undefined).length,
    after: pairs.filter((pair) => pair.before === undefined).length,
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="status" className="min-w-56 flex-1 text-sm">
          <p className="text-lg font-semibold">
            {changes.length
              ? pluralize(changes.length, "difference")
              : "The words are the same"}
          </p>
          <p className="text-muted">
            {changes.length
              ? countKinds(places.map(({ kind }) => kind))
              : "Pictures, stamps and layout can still differ. Look at Appearance to be sure."}
          </p>
        </div>
        {changes.length > 0 && (
          <>
            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="sm"
                disabled={current === 0}
                onClick={() => goTo(current - 1)}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              <span className="min-w-16 text-center text-sm tabular-nums">
                {current + 1} of {changes.length}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={current === changes.length - 1}
                onClick={() => goTo(current + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
            <Button variant="ghost" size="sm" onClick={save}>
              <Download aria-hidden="true" />
              List as CSV
            </Button>
          </>
        )}
      </div>
      {result.isRough && (
        <p className="text-sm text-warning">
          These files have very little in common, so only pages with the same
          number were compared.
        </p>
      )}
      {(lonely.before > 0 || lonely.after > 0) && (
        <p className="text-sm text-muted">
          {[
            lonely.after &&
              `${pluralize(lonely.after, "page")} only in the new file`,
            lonely.before &&
              `${pluralize(lonely.before, "page")} only in the old file`,
          ]
            .filter(Boolean)
            .join(", ")}
          .
        </p>
      )}
      {changes.length > 0 && (
        <ol
          ref={list}
          aria-label="Differences"
          className="relative max-h-56 divide-y divide-border overflow-y-auto rounded-lg border border-border text-sm"
        >
          {places.slice(0, LISTED).map((place, index) => {
            const own = pagesOfChange(
              changes[index],
              result.before,
              result.after,
            );
            const page =
              place.kind === "removed"
                ? `Old page ${own.before + 1}`
                : `Page ${own.after + 1}`;
            return (
              <li key={index}>
                <button
                  type="button"
                  aria-current={index === current}
                  onClick={() => goTo(index)}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-3 px-3 py-2 text-left",
                    index === current
                      ? "bg-accent-soft"
                      : "hover:bg-surface-muted",
                  )}
                >
                  <span
                    className={cn(
                      "mt-1.5 size-2.5 shrink-0 rounded-full",
                      COLORS[place.kind],
                    )}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className="sr-only">{KIND_LABELS[place.kind]}: </span>
                    {place.before.length > 0 && (
                      <del className="text-muted">
                        {shorten(joinWords(place.before))}
                      </del>
                    )}{" "}
                    {place.after.length > 0 && (
                      <ins className="font-medium no-underline">
                        {shorten(joinWords(place.after))}
                      </ins>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-muted tabular-nums">
                    {page}
                  </span>
                </button>
              </li>
            );
          })}
          {changes.length > LISTED && (
            <li className="px-3 py-2 text-muted">
              and {changes.length - LISTED} more. Step through them with Next,
              or save the list.
            </li>
          )}
        </ol>
      )}
      <PageView
        before={before}
        after={after}
        pages={pages}
        onPages={setPages}
        marks={{ before: marksOn("before"), after: marksOn("after") }}
      />
    </div>
  );
};
