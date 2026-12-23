"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowDownUp,
  Copy,
  FilePlus2,
  MoveLeft,
  MoveRight,
  RotateCw,
  Trash2,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";

import { PageGrid } from "../_kit/page-grid";
import { PagesSave } from "../_kit/pages-tool";
import { SinglePdf } from "../_kit/pdf-input";
import type { OpenPdf } from "../_kit/types";
import {
  duplicateSheets,
  insertBlank,
  isUnchanged,
  moveSheets,
  startSheets,
  toPicks,
  type Sheet,
} from "./logic";

/** Most steps kept for Undo. */
const STEPS = 50;

/** Arranging and saving for one opened file. */
const Arranger = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const [sheets, setSheets] = useState<readonly Sheet[]>(() =>
    startSheets(count),
  );
  const [past, setPast] = useState<readonly (readonly Sheet[])[]>([]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const marks = useRef(0);
  const picks = useMemo(
    () =>
      isUnchanged(sheets, count) || !sheets.length ? null : toPicks(sheets),
    [sheets, count],
  );

  /** Applies a change and keeps the old arrangement for Undo. */
  const change = (next: readonly Sheet[]) => {
    setPast([...past.slice(-STEPS + 1), sheets]);
    setSheets(next);
  };

  /** Moves the chosen sheets one place on, as a block. */
  const shift = (by: -1 | 1) => {
    const places = sheets.flatMap(({ key }, index) =>
      selected.has(key) ? [index] : [],
    );
    change(
      moveSheets(
        sheets,
        selected,
        by < 0
          ? Math.max(0, places[0] - 1)
          : Math.min(sheets.length, places[places.length - 1] + 2),
      ),
    );
  };

  /** Gives a mark that makes new keys unique. */
  const nextMark = () => String((marks.current += 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(-1)}
        >
          <MoveLeft aria-hidden="true" />
          Earlier
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(1)}
        >
          <MoveRight aria-hidden="true" />
          Later
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() =>
            change(
              sheets.map((sheet) =>
                selected.has(sheet.key) && sheet.page !== undefined
                  ? { ...sheet, turn: (sheet.turn + 90) % 360 }
                  : sheet,
              ),
            )
          }
        >
          <RotateCw aria-hidden="true" />
          Rotate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => change(duplicateSheets(sheets, selected, nextMark()))}
        >
          <Copy aria-hidden="true" />
          Duplicate
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => {
            change(sheets.filter(({ key }) => !selected.has(key)));
            setSelected(new Set());
          }}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            change(insertBlank(sheets, selected, pdf.sizes, nextMark()))
          }
        >
          <FilePlus2 aria-hidden="true" />
          Empty page
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => change([...sheets].reverse())}
        >
          <ArrowDownUp aria-hidden="true" />
          Reverse all
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!past.length}
          onClick={() => {
            setSheets(past[past.length - 1]);
            setPast(past.slice(0, -1));
          }}
        >
          <Undo2 aria-hidden="true" />
          Undo
        </Button>
      </div>
      <p className="text-sm text-muted">
        Drag pages to a new place. Click pages to choose them for the buttons
        above; chosen pages are dragged together. On a keyboard, Alt and an
        arrow key move the page.
      </p>
      <PageGrid
        document={pdf.document}
        items={sheets}
        selected={selected}
        onSelect={setSelected}
        onMove={(keys, before) => change(moveSheets(sheets, keys, before))}
        label="Pages in their new order"
      />
      <PagesSave
        pdf={pdf}
        picks={picks}
        suffix="reordered"
        label="Save new order"
        busyLabel="Saving"
        hint={
          sheets.length
            ? picks
              ? pluralize(sheets.length, "page")
              : "Nothing changed yet."
            : "At least one page has to stay."
        }
      />
    </div>
  );
};

/** Reorder PDF pages: moves, turns, copies, deletes and adds pages in one grid. */
const ReorderPdfPages = () => (
  <SinglePdf title="Drop the PDF to rearrange">
    {(pdf) => <Arranger key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default ReorderPdfPages;
