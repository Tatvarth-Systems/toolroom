"use client";

import { useEffect, useState } from "react";
import { Copy, LoaderCircle, RefreshCw, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { openPhoto } from "@/tools/security/_kit/photo";

import { loadRaster } from "../_kit/as-pictures";
import { Pager } from "../_kit/pager";
import { EntryGate } from "../_kit/pdf-input";
import type { OpenPdf } from "../_kit/types";
import { usePdfs } from "../_kit/use-pdfs";
import { START, turnPhoto, type CardSide } from "./card-picture";
import { CornerEditor } from "./corner-editor";
import { isUsable } from "./warp";

/** Dots per inch at which PDF pages are drawn, plenty for small print on a card. */
const DPI = 400;

/** Draws one page of a PDF and hands it on as a photo. */
const PdfPage = ({
  pdf,
  onReady,
}: {
  pdf: OpenPdf;
  onReady: (side: CardSide) => void;
}) => {
  const [page, setPage] = useState(0);
  useEffect(() => {
    const control = new AbortController();
    /** Draws the page. */
    const draw = async () => {
      const { drawPage } = await loadRaster();
      const canvas = await drawPage(
        await pdf.document.getPage(page + 1),
        DPI / 72,
        control.signal,
      );
      if (!control.signal.aborted)
        onReady({ name: pdf.name, canvas, corners: START });
    };
    draw().catch(() => undefined);
    return () => control.abort();
  }, [pdf, page, onReady]);
  return (
    <Pager
      kind="Page"
      index={page}
      count={pdf.sizes.length}
      onChange={setPage}
    />
  );
};

/** Place for one side of the card: takes a photo or PDF, then lets its corners be set. */
export const SideSlot = ({
  title,
  side,
  onChange,
  other,
}: {
  title: string;
  side: CardSide | undefined;
  /** Has to stay the same function. */
  onChange: (side: CardSide | undefined) => void;
  /** The other side, which may be on the same picture. */
  other?: CardSide;
}) => {
  const pdfs = usePdfs();
  const [entry] = pdfs.entries;
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState("");

  /** Opens a photo or a PDF. */
  const open = async ([file]: File[]) => {
    setError("");
    pdfs.clear();
    onChange(undefined);
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      pdfs.add([file]);
      return;
    }
    setIsOpening(true);
    try {
      const { canvas } = await openPhoto(file);
      onChange({ name: file.name, canvas, corners: START });
    } catch (problem) {
      setError((problem as Error).message);
    }
    setIsOpening(false);
  };

  /** Makes room for another file. */
  const reset = () => {
    pdfs.clear();
    onChange(undefined);
  };

  const isWaiting =
    isOpening || entry?.state === "open" || entry?.state === "opening";
  return (
    <section className="min-w-0 space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {entry && entry.state !== "open" && (
        <EntryGate entry={entry} pdfs={pdfs} />
      )}
      {entry?.state === "open" && (
        <PdfPage key={entry.pdf.id} pdf={entry.pdf} onReady={onChange} />
      )}
      {!side && isWaiting && entry?.state !== "opening" && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Opening
        </p>
      )}
      {side ? (
        <>
          <div className="flex flex-wrap items-center gap-1">
            <p className="min-w-0 flex-1 truncate text-sm font-medium">
              {side.name}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                onChange({
                  ...side,
                  canvas: turnPhoto(side.canvas),
                  corners: START,
                })
              }
            >
              <RotateCw aria-hidden="true" />
              Turn
            </Button>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RefreshCw aria-hidden="true" />
              Another file
            </Button>
          </div>
          <CornerEditor
            canvas={side.canvas}
            corners={side.corners}
            onChange={(corners) => onChange({ ...side, corners })}
          />
          {!isUsable(side.corners) && (
            <StatusLine error="The corners cross. Put each one on its own corner of the card." />
          )}
        </>
      ) : (
        !isWaiting && (
          <>
            <FileDrop
              accept="image/*,.heic,.heif,application/pdf,.pdf"
              onFiles={(files) => void open(files)}
              title="Drop a photo or scan"
              hint="JPG, PNG, WebP, HEIC or PDF. It stays on this device."
              className="py-6"
            />
            {error && <StatusLine error={error} />}
            {other && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onChange({ ...other, corners: START })}
              >
                <Copy aria-hidden="true" />
                It is on the same picture
              </Button>
            )}
          </>
        )
      )}
    </section>
  );
};
