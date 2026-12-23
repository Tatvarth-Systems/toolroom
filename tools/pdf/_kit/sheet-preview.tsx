"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Pager } from "./pager";
import type { Sheet } from "./sheet-plan";
import type { ViewerDocument } from "./viewer";

/** Loads the drawing code in the browser only. */
const loadDrawing = () => (import.meta.env.SSR ? null : import("./draw-sheet"));

/** Shows planned sheets one at a time, as they will be printed. */
export const SheetPreview = ({
  document,
  sheets,
  kind = "Sheet",
  caption,
  foldLine = false,
}: {
  document: ViewerDocument;
  /** Keep the same list while nothing changes. */
  sheets: readonly Sheet[];
  /** What is counted, e.g. "Sheet" or "Page". */
  kind?: string;
  /** Says more about one sheet, such as which side of the paper it is. */
  caption?: (index: number) => ReactNode;
  /** Draws a line where the paper is folded. */
  foldLine?: boolean;
}) => {
  const [wanted, setWanted] = useState(0);
  const index = Math.min(wanted, sheets.length - 1);
  const sheet = sheets.at(index);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!sheet) return;
    const control = new AbortController();
    /** Draws the sheet, then swaps it in, so that nothing flickers. */
    const draw = async () => {
      const drawing = await loadDrawing();
      if (!drawing) return;
      const made = await drawing.drawSheet(document, sheet, control.signal);
      const target = canvas.current;
      if (!target || control.signal.aborted) return;
      target.width = made.width;
      target.height = made.height;
      target.getContext("2d")?.drawImage(made, 0, 0);
      made.width = 0;
    };
    draw().catch(() => undefined);
    return () => control.abort();
  }, [document, sheet]);

  if (!sheet) return null;
  return (
    <div className="space-y-2">
      <div className="flex min-h-9 flex-wrap items-center gap-x-4">
        <Pager
          kind={kind}
          index={index}
          count={sheets.length}
          onChange={setWanted}
        />
        {caption && (
          <span className="text-sm text-muted">{caption(index)}</span>
        )}
      </div>
      <div className="flex justify-center rounded-lg border border-border bg-surface-muted p-4">
        <div className="relative">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`Preview of ${kind.toLowerCase()} ${index + 1}`}
            className={cn(
              "block max-w-full bg-white shadow-md ring-1 ring-black/10",
              sheet.width > sheet.height ? "max-h-96" : "max-h-120",
            )}
          />
          {foldLine && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-1/2 border-l border-dashed border-accent"
            />
          )}
        </div>
      </div>
    </div>
  );
};
