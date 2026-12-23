"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";

import { pluralize } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";

import { loadRaster } from "../_kit/as-pictures";
import { PageGrid } from "../_kit/page-grid";
import { PagesSave } from "../_kit/pages-tool";
import { SinglePdf } from "../_kit/pdf-input";
import type { OpenPdf } from "../_kit/types";
import { remainingPages } from "../delete-pdf-pages/logic";
import { blankPages, inkShare, LEVELS, type Level } from "./logic";

/** Longest side at which pages are looked at. Smaller would blur thin writing away. */
const SIDE = 700;

/** Finds, shows and removes the blank pages of one opened file. */
const Cleaner = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [shares, setShares] = useState<readonly number[]>([]);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<Level>("specks");
  /** Pages where the visitor decided otherwise. */
  const [swapped, setSwapped] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const control = new AbortController();
    /** Measures every page and shows how far it is. */
    const measure = async () => {
      const { inspectPages } = await loadRaster();
      const found: number[] = [];
      await inspectPages(
        pdf.document,
        SIDE,
        (_, pixels) => {
          found.push(inkShare(pixels));
          if (found.length % 10 === 0) setShares([...found]);
        },
        control.signal,
      );
      setShares(found);
    };
    measure().catch(() => !control.signal.aborted && setFailed(true));
    return () => control.abort();
  }, [pdf.document]);

  const removed = useMemo(() => {
    const found = new Set(blankPages(shares, level));
    for (const page of swapped) if (!found.delete(page)) found.add(page);
    return found;
  }, [shares, level, swapped]);
  const items = useMemo(
    () => pdf.sizes.map((_, page) => ({ key: String(page), page })),
    [pdf.sizes],
  );
  const selected = useMemo(() => new Set([...removed].map(String)), [removed]);
  const isDone = shares.length === count;
  const picks = useMemo(() => {
    const left = remainingPages(count, [...removed]);
    return isDone && removed.size && left.length
      ? left.map((page) => ({ source: 0, page }))
      : null;
  }, [count, removed, isDone]);

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="What counts as blank"
          value={level}
          options={LEVELS}
          onChange={(next) => {
            setLevel(next);
            setSwapped(new Set());
          }}
        />
      </OptionBar>
      {failed && (
        <StatusLine error="Some pages couldn't be read, so they weren't checked. Click the blank ones yourself with Delete PDF Pages." />
      )}
      {!failed && (
        <p role="status" className="flex items-center gap-2 text-sm">
          {!isDone && (
            <LoaderCircle
              className="size-4 animate-spin text-accent"
              aria-hidden="true"
            />
          )}
          {isDone
            ? removed.size
              ? `${pluralize(removed.size, "page")} will go. Click a page to keep it or to remove it.`
              : "No blank pages found. Click a page if one should go anyway."
            : `Looking at page ${shares.length + 1} of ${count}`}
        </p>
      )}
      <PageGrid
        document={pdf.document}
        items={items}
        selected={selected}
        onSelect={(next) => {
          const changed = items
            .map(({ page }) => page)
            .filter(
              (page) => next.has(String(page)) !== selected.has(String(page)),
            );
          setSwapped((current) => {
            const result = new Set(current);
            for (const page of changed)
              if (!result.delete(page)) result.add(page);
            return result;
          });
        }}
        tone={({ key }) => (selected.has(key) ? "drop" : "plain")}
        label="Pages, with the blank ones marked"
      />
      <PagesSave
        pdf={pdf}
        picks={picks}
        suffix="no-blanks"
        label="Remove blank pages"
        busyLabel="Removing pages"
        hint={
          picks
            ? `${pluralize(picks.length, "page")} stay.`
            : isDone && removed.size === count
              ? "At least one page has to stay."
              : undefined
        }
      />
    </div>
  );
};

/** Remove blank pages: finds empty pages in a scan and takes them out. */
const RemoveBlankPages = () => (
  <SinglePdf title="Drop the PDF with blank pages" sample="blanks">
    {(pdf) => <Cleaner key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default RemoveBlankPages;
