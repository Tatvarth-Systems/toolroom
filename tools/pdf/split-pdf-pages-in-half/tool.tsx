"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Scissors } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { stem } from "../_kit/file-name";
import { FileNameField, pdfName } from "../_kit/file-name-field";
import { PageGrid } from "../_kit/page-grid";
import { SinglePdf } from "../_kit/pdf-input";
import { RunBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { ViewerDocument } from "../_kit/viewer";
import { planCuts, widePages, type SheetKind } from "./halves";
import type { HalvesInput } from "./logic";

const KINDS = [
  { value: "book", label: "Open book, left page first" },
  { value: "right-to-left", label: "Open book, right page first" },
  { value: "booklet", label: "Folded booklet" },
] as const satisfies readonly { value: SheetKind; label: string }[];

const DIRECTIONS = [
  { value: "down", label: "Left and right" },
  { value: "across", label: "Top and bottom" },
] as const;

/** Loads the viewer in the browser only. */
const loadViewer = () =>
  import.meta.env.SSR ? null : import("../_kit/viewer");

/** One page at a readable size, with a line where it will be cut. */
const CutPreview = ({
  document,
  page,
  place,
  across,
}: {
  document: ViewerDocument;
  page: number;
  place: number;
  across: boolean;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const control = new AbortController();
    /** Draws the page. */
    const draw = async () => {
      const viewer = await loadViewer();
      if (!viewer) return;
      const proxy = await document.getPage(page + 1);
      const { width, height } = proxy.getViewport({ scale: 1 });
      const picture = await viewer.drawPage(
        proxy,
        1100 / Math.max(width, height),
        control.signal,
      );
      const target = canvas.current;
      if (!target || control.signal.aborted) return;
      target.width = picture.width;
      target.height = picture.height;
      target.getContext("2d")?.drawImage(picture, 0, 0);
      picture.width = 0;
    };
    draw().catch(() => undefined);
    return () => control.abort();
  }, [document, page]);
  return (
    <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-3">
      <div className="relative">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Page ${page + 1} with the cut at ${Math.round(place * 100)}%`}
          className="max-h-80 max-w-full bg-white shadow-sm"
        />
        <span
          aria-hidden="true"
          className={
            across
              ? "absolute inset-x-0 border-t-2 border-dashed border-accent"
              : "absolute inset-y-0 border-l-2 border-dashed border-accent"
          }
          style={{ [across ? "top" : "left"]: `${place * 100}%` }}
        />
      </div>
    </div>
  );
};

/** Settings and result for one opened file. */
const Halver = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => {
    const wide = widePages(pdf.sizes);
    return new Set((wide.length ? wide : [...pdf.sizes.keys()]).map(String));
  });
  const [direction, setDirection] = useState<"down" | "across">("down");
  const [kind, setKind] = useState<SheetKind>("book");
  const [percent, setPercent] = useState(50);
  const [name, setName] = useState(`${stem(pdf.name)}-single-pages`);
  const across = direction === "across";
  const place = percent / 100;

  const cuts = useMemo(
    () =>
      planCuts(count, {
        chosen: new Set([...selected].map(Number)),
        place,
        across,
        kind,
      }),
    [count, selected, place, across, kind],
  );
  const input = useMemo(
    (): HalvesInput | null =>
      selected.size
        ? {
            source: { file: pdf.file, password: pdf.password },
            cuts,
            name: pdfName(name, "single-pages"),
          }
        : null,
    [pdf, selected.size, cuts, name],
  );
  const items = useMemo(
    () => pdf.sizes.map((_, page) => ({ key: String(page), page })),
    [pdf.sizes],
  );
  const shown = Math.min(...[...selected].map(Number), count - 1);
  const left = count - selected.size;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl
          label="Halves"
          options={DIRECTIONS}
          value={direction}
          onChange={setDirection}
        />
        <InlineSelect
          label="Scan of"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
      </div>
      <CutPreview
        document={pdf.document}
        page={shown}
        place={place}
        across={across}
      />
      <div className="max-w-md">
        <Slider
          label="Where to cut"
          value={percent}
          min={20}
          max={80}
          step={0.5}
          unit="%"
          onChange={setPercent}
        />
      </div>
      <Checkbox
        label="Cut all pages"
        checked={selected.size === count}
        onChange={(event) =>
          setSelected(
            new Set(
              (event.target.checked
                ? [...pdf.sizes.keys()]
                : widePages(pdf.sizes)
              ).map(String),
            ),
          )
        }
      />
      <PageGrid
        document={pdf.document}
        items={items}
        selected={selected}
        onSelect={setSelected}
        mark={({ key }) =>
          selected.has(key) && (
            <Scissors className="size-3.5" aria-hidden="true" />
          )
        }
        label="Pages to cut in half"
      />
      <OptionBar>
        <FileNameField value={name} onChange={setName} />
      </OptionBar>
      <RunBar
        job="halves"
        input={input}
        label="Split in half"
        busyLabel="Cutting pages"
        hint={
          !selected.size
            ? "Choose at least one page to cut."
            : kind === "booklet" && left > 0
              ? `${pluralize(left, "page")} not chosen will be left out.`
              : `${pluralize(count, "page")} become ${cuts.length}.`
        }
      />
    </div>
  );
};

/** Split PDF pages in half: turns scans of an open book into single pages. */
const SplitPdfPagesInHalf = () => (
  <SinglePdf title="Drop the PDF with two pages side by side" sample="book">
    {(pdf) => <Halver key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default SplitPdfPagesInHalf;
