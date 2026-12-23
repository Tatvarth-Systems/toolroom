"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { MM, PAPERS, paperSize, readMm, type PaperName } from "../_kit/paper";
import { SinglePdf } from "../_kit/pdf-input";
import { SheetPreview } from "../_kit/sheet-preview";
import { SheetsSave } from "../_kit/sheets-save";
import type { OpenPdf } from "../_kit/types";
import { planSheets, type LayoutOptions } from "./logic";

const COUNTS = ["2", "4", "6", "8", "9", "16", "custom"].map((value) => ({
  value,
  label: value === "custom" ? "Own grid" : value,
}));

const ORIENTATIONS = [
  { value: "auto", label: "Best fit" },
  { value: "portrait", label: "Upright" },
  { value: "landscape", label: "Lying" },
] as const;

const ORDERS = [
  { value: "across", label: "Row by row" },
  { value: "down", label: "Column by column" },
  { value: "right", label: "Row by row, from the right" },
] as const;

/** Most rows or columns of an own grid. */
const MOST = 10;

/** Reads a number of rows or columns. */
const readCount = (text: string): number | undefined => {
  const value = Number(text.trim());
  return Number.isInteger(value) && value >= 1 && value <= MOST
    ? value
    : undefined;
};

/** Settings, preview and result for one opened file. */
const Layouter = ({ pdf }: { pdf: OpenPdf }) => {
  const [count, setCount] = useState("2");
  const [columns, setColumns] = useState("3");
  const [rows, setRows] = useState("3");
  const [paper, setPaper] = useState<PaperName>("a4");
  const [orientation, setOrientation] =
    useState<LayoutOptions["orientation"]>("auto");
  const [order, setOrder] =
    useState<(typeof ORDERS)[number]["value"]>("across");
  const [margin, setMargin] = useState("5");
  const [gap, setGap] = useState("4");
  const [frames, setFrames] = useState(true);
  const [mayTurn, setMayTurn] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const isCustom = count === "custom";
  const own = { columns: readCount(columns), rows: readCount(rows) };
  const edge = readMm(margin, 30);
  const space = readMm(gap, 30);
  const gridError = isCustom && !(own.columns && own.rows);
  const sheets = useMemo(() => {
    const [across, down] = [readCount(columns), readCount(rows)];
    const grid = isCustom
      ? across && down && { columns: across, rows: down }
      : Number(count);
    if (!grid || edge === undefined || space === undefined) return null;
    return planSheets(pdf.sizes, {
      paper: paperSize(paper),
      grid,
      orientation,
      margin: edge * MM,
      gap: space * MM,
      down: order === "down",
      rightToLeft: order === "right",
      frames,
      mayTurn,
      repeat,
    });
  }, [
    pdf.sizes,
    isCustom,
    count,
    columns,
    rows,
    paper,
    orientation,
    edge,
    space,
    order,
    frames,
    mayTurn,
    repeat,
  ]);

  return (
    <div className="space-y-4">
      <SegmentedControl
        label="Pages on each sheet"
        options={COUNTS}
        value={count}
        onChange={setCount}
        className="max-w-full flex-wrap"
      />
      <OptionBar>
        <InlineSelect
          label="Paper"
          value={paper}
          options={PAPERS}
          onChange={setPaper}
        />
        <InlineSelect
          label="Direction"
          value={orientation}
          options={ORIENTATIONS}
          onChange={setOrientation}
        />
        <InlineSelect
          label="Order"
          value={order}
          options={ORDERS}
          onChange={setOrder}
        />
      </OptionBar>
      <div className="flex flex-wrap items-start gap-3">
        {isCustom && (
          <>
            <NumberField
              label="Columns"
              value={columns}
              onChange={setColumns}
              error={own.columns ? undefined : `1 to ${MOST}`}
              className="w-28"
            />
            <NumberField
              label="Rows"
              value={rows}
              onChange={setRows}
              error={own.rows ? undefined : `1 to ${MOST}`}
              className="w-28"
            />
          </>
        )}
        <NumberField
          label="Empty edge"
          suffix="mm"
          value={margin}
          onChange={setMargin}
          error={edge === undefined ? "0 to 30" : undefined}
          className="w-28"
        />
        <NumberField
          label="Between pages"
          suffix="mm"
          value={gap}
          onChange={setGap}
          error={space === undefined ? "0 to 30" : undefined}
          className="w-32"
        />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox
          label="Thin line around each page"
          checked={frames}
          onChange={(event) => setFrames(event.target.checked)}
        />
        <Checkbox
          label="Turn pages sideways if they get larger"
          checked={mayTurn}
          onChange={(event) => setMayTurn(event.target.checked)}
        />
        <Checkbox
          label="Fill each sheet with copies of one page"
          checked={repeat}
          onChange={(event) => setRepeat(event.target.checked)}
        />
      </div>
      {sheets && <SheetPreview document={pdf.document} sheets={sheets} />}
      <SheetsSave
        pdf={pdf}
        sheets={sheets}
        suffix={
          isCustom ? `${columns}x${rows}-per-sheet` : `${count}-per-sheet`
        }
        label="Save sheets"
        hint={
          sheets
            ? `${pluralize(pdf.sizes.length, "page")} on ${pluralize(sheets.length, "sheet")}.`
            : gridError
              ? "Type how many columns and rows you want."
              : "Check the numbers above."
        }
      />
    </div>
  );
};

/** PDF pages per sheet: puts 2, 4 or more pages on each sheet of paper. */
const PdfPagesPerSheet = () => (
  <SinglePdf title="Drop the PDF to put on fewer sheets" sample="report">
    {(pdf) => <Layouter key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfPagesPerSheet;
