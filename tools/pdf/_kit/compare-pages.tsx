"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

import type { ViewerDocument } from "./viewer";

const SIDES = [
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
] as const;

const ZOOMS = [
  { value: "1", label: "100%" },
  { value: "2", label: "200%" },
] as const;

/** Loads the viewer in the browser only. */
const loadViewer = () => (import.meta.env.SSR ? null : import("./viewer"));

/** Shows a page of the old and the new file in the same spot, so that switching shows any difference. */
export const ComparePages = ({
  before,
  after,
}: {
  before: ViewerDocument;
  /** The new file. Keep the same bytes while nothing changes. */
  after: Uint8Array<ArrayBuffer>;
}) => {
  const [side, setSide] = useState<"before" | "after">("after");
  const [zoom, setZoom] = useState<"1" | "2">("1");
  const [page, setPage] = useState(0);
  const [opened, setOpened] = useState<{
    after: Uint8Array;
    document: ViewerDocument;
  }>();
  const [drawn, setDrawn] = useState("");
  const beforeCanvas = useRef<HTMLCanvasElement>(null);
  const afterCanvas = useRef<HTMLCanvasElement>(null);
  const document = opened?.after === after ? opened.document : undefined;

  useEffect(() => {
    let live = true;
    let made: ViewerDocument | undefined;
    /** Opens the new file for viewing. */
    const open = async () => {
      const viewer = await loadViewer();
      const result = await viewer?.openForViewing(new Blob([after]));
      if (result?.state !== "open") return;
      made = result.document;
      if (live) setOpened({ after, document: made });
      else void made.loadingTask.destroy();
    };
    void open();
    return () => {
      live = false;
      void made?.loadingTask.destroy();
    };
  }, [after]);

  const wanted = `${page} ${zoom}`;
  useEffect(() => {
    if (!document) return;
    const control = new AbortController();
    /** Draws one page and copies it to the canvas on screen. */
    const draw = async (
      from: ViewerDocument,
      target: HTMLCanvasElement | null,
    ) => {
      const viewer = await loadViewer();
      if (!viewer || !target) return;
      // A screen shows 96 dots per inch at normal size, or more when it is a sharp one.
      const scale = (96 / 72) * Number(zoom);
      const density = Math.min(2, window.devicePixelRatio || 1);
      const proxy = await from.getPage(page + 1);
      const picture = await viewer.drawPage(
        proxy,
        scale * density,
        control.signal,
      );
      if (control.signal.aborted) return;
      target.width = picture.width;
      target.height = picture.height;
      target.style.width = `${proxy.getViewport({ scale }).width}px`;
      target.getContext("2d")?.drawImage(picture, 0, 0);
      picture.width = 0;
    };
    void Promise.all([
      draw(before, beforeCanvas.current),
      draw(document, afterCanvas.current),
    ]).then(
      () => !control.signal.aborted && setDrawn(wanted),
      () => undefined,
    );
    return () => control.abort();
  }, [before, document, page, zoom, wanted]);

  const count = before.numPages;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl
          label="File to look at"
          options={SIDES}
          value={side}
          onChange={setSide}
        />
        <SegmentedControl
          label="Zoom"
          options={ZOOMS}
          value={zoom}
          onChange={setZoom}
        />
        {count > 1 && (
          <div className="flex items-center gap-1 text-sm">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Previous page"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span className="tabular-nums">
              Page {page + 1} of {count}
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Next page"
              disabled={page === count - 1}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`Page ${page + 1} ${side}`}
        className={cn(
          "max-h-[32rem] min-h-64 overflow-auto rounded-lg border border-border bg-surface-muted p-3 transition-opacity",
          drawn !== wanted && "opacity-50",
        )}
      >
        <canvas
          ref={beforeCanvas}
          className={cn("mx-auto max-w-none", side !== "before" && "hidden")}
        />
        <canvas
          ref={afterCanvas}
          className={cn("mx-auto max-w-none", side !== "after" && "hidden")}
        />
      </div>
    </div>
  );
};
