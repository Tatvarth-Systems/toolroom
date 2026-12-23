"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";

import { CropEditor } from "../_kit/crop-editor";
import { Pager } from "../_kit/pager";
import { MM } from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import type { View } from "../_kit/placement";
import { SheetPreview } from "../_kit/sheet-preview";
import { SheetsSave } from "../_kit/sheets-save";
import type { OpenPdf } from "../_kit/types";
import { usePrintedAreas } from "../_kit/use-printed-areas";
import {
  CELLS,
  findLabels,
  LABELS,
  labelScale,
  LAYOUTS,
  planLabels,
  suggestLabel,
  type LabelName,
  type Layout,
} from "./plan";

const PAPERS = [
  ...LABELS,
  { value: "sheet4", label: "A4, 4 on a sheet" },
  { value: "sheet2", label: "A4, 2 on a sheet" },
] as const;

const PAGES = [
  { value: "all", label: "Every page" },
  { value: "odd", label: "Pages 1, 3, 5" },
  { value: "even", label: "Pages 2, 4, 6" },
] as const;

/** Parts of a page that are looked at: the halves first, then the quarters. */
const PARTS = [...CELLS.two, ...CELLS.four];

/** Empty edge of a label in millimeters, since label printers don't reach the very edge. */
const EDGE = 2;

/** Below this scale a barcode gets hard to read. */
const TOO_SMALL = 0.8;

/** Settings, preview and result for one opened file. */
const Labeler = ({ pdf }: { pdf: OpenPdf }) => {
  const [layout, setLayout] = useState<Layout>("one");
  const [paper, setPaper] = useState<LabelName | "sheet4" | "sheet2">("4x6");
  const [chosen, setChosen] = useState<(typeof PAGES)[number]["value"]>("all");
  const [page, setPage] = useState(0);
  const [marked, setMarked] = useState<View>();
  const { areas, done, failed } = usePrintedAreas(pdf, PARTS);

  const pages = useMemo(
    () =>
      pdf.sizes.flatMap((_, index) =>
        chosen === "all" || index % 2 === Number(chosen === "even")
          ? [index]
          : [],
      ),
    [pdf.sizes, chosen],
  );
  const suggested = useMemo(
    () =>
      areas ? suggestLabel(pages.map((index) => areas[index])) : undefined,
    [areas, pages],
  );
  const view = marked ?? suggested ?? CELLS.two[0];
  const labels = useMemo(() => {
    if (layout === "one") return pages.map((index) => ({ page: index, view }));
    if (!areas) return [];
    const printed = areas.map((found) =>
      layout === "two" ? found.slice(0, 2) : found.slice(2),
    );
    return findLabels(pdf.sizes, printed, pages);
  }, [layout, pages, view, areas, pdf.sizes]);
  const sheets = useMemo(
    () =>
      labels.length
        ? planLabels(
            pdf.sizes,
            labels,
            paper === "sheet4"
              ? { perSheet: 4 }
              : paper === "sheet2"
                ? { perSheet: 2 }
                : { size: paper },
            EDGE * MM,
          )
        : null,
    [labels, paper, pdf.sizes],
  );
  const scale = sheets ? labelScale(pdf.sizes, sheets) : 1;

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Print on"
          value={paper}
          options={PAPERS}
          onChange={setPaper}
        />
        <InlineSelect
          label="Labels are on"
          value={chosen}
          options={PAGES}
          onChange={setChosen}
        />
      </OptionBar>
      <SegmentedControl
        label="Labels on each page"
        options={LAYOUTS}
        value={layout}
        onChange={setLayout}
        className="max-w-full flex-wrap"
      />
      {!areas && !failed && (
        <p role="status" className="text-sm text-muted">
          Looking for labels, page {done + 1} of {pdf.sizes.length}
        </p>
      )}
      {failed && (
        <StatusLine error="Labels couldn't be found by themselves in this file. Choose One per page and mark the label." />
      )}
      {layout === "one" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-sm">
              Drag over the label. The same place is used on every page.
            </p>
            {marked && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMarked(undefined)}
              >
                Back to the suggestion
              </Button>
            )}
            <Pager
              kind="Page"
              index={page}
              count={pdf.sizes.length}
              onChange={setPage}
            />
          </div>
          <CropEditor
            document={pdf.document}
            page={page}
            view={view}
            onChange={setMarked}
          />
        </div>
      )}
      {sheets && (
        <SheetPreview
          document={pdf.document}
          sheets={sheets}
          kind={paper.startsWith("sheet") ? "Sheet" : "Label"}
          caption={() => `Printed at ${Math.round(scale * 100)}%`}
        />
      )}
      {scale < TOO_SMALL && (
        <p className="text-sm text-warning">
          Labels get much smaller than the original here. Scan a barcode from a
          test print before you use them.
        </p>
      )}
      <SheetsSave
        pdf={pdf}
        sheets={sheets}
        suffix="labels"
        label="Save labels"
        hint={
          sheets
            ? `${pluralize(labels.length, "label")} on ${pluralize(sheets.length, paper.startsWith("sheet") ? "sheet" : "page")}.`
            : areas
              ? "No label found on the chosen pages."
              : undefined
        }
      />
    </div>
  );
};

/** Shipping label cropper: cuts labels out of A4 pages and puts them on label paper. */
const ShippingLabelCropper = () => (
  <SinglePdf title="Drop the PDF with your labels" sample="labels">
    {(pdf) => <Labeler key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default ShippingLabelCropper;
