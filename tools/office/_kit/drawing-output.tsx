"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { exactSvgUrl, loadSvg } from "@/tools/design/_kit/draw-svg";

import {
  fitPaper,
  PAPERS,
  type Drawing,
  type Measure,
  type Paper,
} from "./draw";

let context: CanvasRenderingContext2D | null | undefined;

/** Measures text in the device's own font. Browser only. */
export const measureText: Measure = (text, size, isBold) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * size * 0.56;
  // At the real size, because system fonts are spaced wider when they are small.
  context.font = `${isBold ? 600 : 400} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  return context.measureText(text).width * 1.02;
};

// Browsers refuse or blank larger canvases, phones earliest.
const MOST_SIDE = 8000;
const MOST_PIXELS = 16_000_000;
/** Below this many points, printed text is hard to read. */
const LEAST_POINTS = 6;
const PAPER_OPTIONS = Object.entries(PAPERS).map(([value, { label }]) => ({
  value,
  label,
}));
const ZOOMS = [
  { value: "fit", label: "Fit width" },
  { value: "full", label: "Full size" },
] as const;

/** Draws the picture as a PNG, twice as sharp as on screen when the size allows it. */
const toPng = async ({ svg, width, height }: Drawing): Promise<Blob> => {
  const image = await loadSvg(svg, exactSvgUrl);
  const scale = Math.min(
    2,
    MOST_SIDE / Math.max(width, height),
    Math.sqrt(MOST_PIXELS / (width * height)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const target = canvas.getContext("2d");
  if (!target) throw new Error("Canvas is not available");
  target.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/png",
    ),
  );
};

/** Shows a drawing and offers it as a print on one page, a PNG or an SVG. */
export const DrawingOutput = ({
  drawing,
  alt,
  filename,
  smallest = 11,
}: {
  drawing: Drawing;
  /** What the picture shows, for people who can't see it. */
  alt: string;
  filename: string;
  /** Size of the smallest text in the drawing, in pixels. */
  smallest?: number;
}) => {
  const hydrated = useHydrated();
  const [paper, setPaper] = useState<Paper>("a4");
  const [zoom, setZoom] = useState<"fit" | "full">("fit");
  const [failed, setFailed] = useState(false);
  usePrintTitle(filename);
  const url = exactSvgUrl(drawing.svg);
  const sheet = fitPaper(drawing, paper);
  const points = smallest * 0.75 * sheet.scale;

  /** Saves the PNG, or says so if the browser can't make one. */
  const savePng = async () => {
    try {
      downloadBlob(await toPng(drawing), `${filename}.png`);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <section aria-label="Picture" className="space-y-3">
      {hydrated &&
        createPortal(
          <div className="print-only office-sheet">
            <style>
              {`@page office-sheet { size: ${PAPERS[paper].css} ${sheet.isLandscape ? "landscape" : "portrait"}; margin: ${sheet.margin}mm; }
                .print-only.office-sheet { page: office-sheet; }`}
            </style>
            {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise */}
            <img
              src={url}
              alt=""
              style={{
                display: "block",
                margin: "0 auto",
                width: `${sheet.width}mm`,
                height: `${sheet.height}mm`,
              }}
            />
          </div>,
          document.body,
        )}
      <SegmentedControl
        label="Size of the preview"
        options={ZOOMS}
        value={zoom}
        onChange={setZoom}
      />
      <div
        className="max-h-[36rem] overflow-auto rounded-lg border border-border bg-white"
        // A box that scrolls has to be reachable with the keyboard.
        tabIndex={0}
        role="group"
        aria-label="Preview"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise */}
        <img
          src={url}
          alt={alt}
          width={drawing.width}
          height={drawing.height}
          className={
            zoom === "fit" ? "mx-auto h-auto max-w-full" : "max-w-none"
          }
        />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <SelectField
          label="Paper"
          value={paper}
          onChange={(value) => setPaper(value as Paper)}
          options={PAPER_OPTIONS}
          className="w-32"
        />
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Print or save PDF
        </Button>
        <Button variant="secondary" onClick={() => void savePng()}>
          <Download aria-hidden="true" />
          PNG
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            downloadText(drawing.svg, `${filename}.svg`, "image/svg+xml")
          }
        >
          <Download aria-hidden="true" />
          SVG
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          Your browser couldn’t make the picture. Print it, or save it as a PDF
          from the print window.
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted">
        Prints on one {PAPERS[paper].label} page.
        {points < LEAST_POINTS &&
          ` At this size the text is only ${points.toFixed(1)} points high and hard to read. ${paper === "a3" ? "Show less, or save the picture and print it as a poster." : "Choose A3 or show less."}`}
      </p>
    </section>
  );
};
