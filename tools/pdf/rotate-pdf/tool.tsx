"use client";

import { useMemo, useState } from "react";
import { RotateCcw, RotateCw, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/utils";

import { PageGrid, type GridItem } from "../_kit/page-grid";
import { PagesSave } from "../_kit/pages-tool";
import { SinglePdf } from "../_kit/pdf-input";
import type { OpenPdf } from "../_kit/types";
import { findSideways, turnPages } from "./logic";

/** Turning and saving for one opened file. */
const Rotator = ({ pdf }: { pdf: OpenPdf }) => {
  const [turns, setTurns] = useState<readonly number[]>(() =>
    pdf.sizes.map(() => 0),
  );
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const sideways = useMemo(() => findSideways(pdf.sizes), [pdf.sizes]);
  const items = useMemo(
    () =>
      turns.map((turn, page): GridItem => ({ key: String(page), page, turn })),
    [turns],
  );
  const changed = turns.filter(Boolean).length;
  const picks = useMemo(
    () =>
      changed ? turns.map((turn, page) => ({ source: 0, page, turn })) : null,
    [turns, changed],
  );

  /** Turns the chosen pages, or all of them. */
  const turn = (by: number) =>
    setTurns(turnPages(turns, new Set([...selected].map(Number)), by));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => turn(-90)}>
          <RotateCcw aria-hidden="true" />
          Left
        </Button>
        <Button variant="secondary" onClick={() => turn(90)}>
          <RotateCw aria-hidden="true" />
          Right
        </Button>
        <Button variant="secondary" onClick={() => turn(180)}>
          Upside down
        </Button>
        {sideways.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => setSelected(new Set(sideways.map(String)))}
          >
            Choose the {pluralize(sideways.length, "page")} lying the other way
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={!changed}
          onClick={() => setTurns(pdf.sizes.map(() => 0))}
        >
          <Undo2 aria-hidden="true" />
          Undo all turns
        </Button>
      </div>
      <p role="status" className="text-sm text-muted">
        {selected.size
          ? `The buttons turn the ${pluralize(selected.size, "chosen page")}.`
          : "The buttons turn all pages. Click pages to turn only those."}
      </p>
      <PageGrid
        document={pdf.document}
        items={items}
        selected={selected}
        onSelect={setSelected}
        label="Pages to turn"
        actions={({ page = 0 }) => (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Turn page ${page + 1} right`}
            onClick={() => setTurns(turnPages(turns, new Set([page]), 90))}
          >
            <RotateCw aria-hidden="true" />
          </Button>
        )}
      />
      <PagesSave
        pdf={pdf}
        picks={picks}
        suffix="rotated"
        label="Save rotated PDF"
        busyLabel="Saving"
        hint={
          changed
            ? `${pluralize(changed, "page")} turned`
            : "Turn at least one page."
        }
      />
    </div>
  );
};

/** Rotate PDF: turns all pages or only some, and saves them that way. */
const RotatePdf = () => (
  <SinglePdf title="Drop the PDF to rotate">
    {(pdf) => <Rotator key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default RotatePdf;
