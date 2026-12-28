"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { downloadBlob, downloadText } from "@/lib/download";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { exactSvgUrl, loadSvg } from "@/tools/design/_kit/draw-svg";

import type { Drawing, Measure } from "./draw";
import { RowPicker } from "./row-picker";
import { PIXELS, SHEET_FONT } from "./sheet";

let context: CanvasRenderingContext2D | null | undefined;

/** Measures the text of a sheet in millimetres. Browser only. */
export const measureSheet: Measure = (text, size, isBold) => {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return text.length * size * 0.56;
  context.font = `${isBold ? 600 : 400} ${size * PIXELS}px ${SHEET_FONT}`;
  return (context.measureText(text).width / PIXELS) * 1.02;
};

/** Dots per inch of the PNG. */
const DPI = 200;

/** Draws a sheet as a PNG. */
const toPng = async ({ svg, width, height }: Drawing): Promise<Blob> => {
  const image = await loadSvg(svg, exactSvgUrl);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((width / 25.4) * DPI);
  canvas.height = Math.round((height / 25.4) * DPI);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/png",
    ),
  );
};

/** Shows sheets of paper drawn in millimetres and offers them as a print in their real size, PNG or SVG. */
export const SheetOutput = ({
  sheets,
  names,
  alt,
  filename,
}: {
  sheets: readonly Drawing[];
  /** Name of each sheet, such as the month. */
  names: readonly string[];
  /** What a sheet shows, for people who can't see it. */
  alt: string;
  filename: string;
}) => {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  usePrintTitle(filename);
  const index = Math.min(chosen, sheets.length - 1);
  const sheet = sheets[index];
  if (!sheet) return null;
  const file = sheets.length > 1 ? `${filename}-${index + 1}` : filename;

  /** Saves the PNG, or says so if the browser can't make one. */
  const savePng = async () => {
    try {
      downloadBlob(await toPng(sheet), `${file}.png`);
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  };

  return (
    <section aria-label="Sheets" className="space-y-3">
      {hydrated &&
        createPortal(
          <div className="print-only paper-sheet">
            <style>
              {`@page paper-sheet { size: ${sheet.width}mm ${sheet.height}mm; margin: 0; }
                .print-only.paper-sheet { page: paper-sheet; }
                .print-only.paper-sheet img { display: block; break-inside: avoid; }
                .print-only.paper-sheet img:not(:last-child) { break-after: page; }`}
            </style>
            {sheets.map((one, at) => (
              // eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise
              <img
                key={at}
                src={exactSvgUrl(one.svg)}
                alt=""
                // A hair less than the paper, or rounding would add empty pages.
                style={{
                  width: `${one.width}mm`,
                  height: `${one.height - 0.2}mm`,
                  objectFit: "none",
                  objectPosition: "top left",
                }}
              />
            ))}
          </div>,
          document.body,
        )}
      {sheets.length > 1 && (
        <RowPicker
          index={index}
          count={sheets.length}
          name={names[index] ?? ""}
          onChange={setChosen}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise */}
      <img
        src={exactSvgUrl(sheet.svg)}
        alt={[alt, names[index]].filter(Boolean).join(": ")}
        className="mx-auto h-auto max-h-[52rem] w-auto max-w-full rounded border border-border bg-white"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {sheets.length > 1
            ? `Print or save ${sheets.length} pages as PDF`
            : "Print or save PDF"}
        </Button>
        <Button variant="secondary" onClick={() => void savePng()}>
          <Download aria-hidden="true" />
          PNG
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            downloadText(sheet.svg, `${file}.svg`, "image/svg+xml")
          }
        >
          <Download aria-hidden="true" />
          SVG
        </Button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm text-danger">
          Your browser couldn’t make the picture. Print it, or save it as a PDF
          from the print window.
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted">
        In the print window, choose the same paper and a scale of 100%.
      </p>
    </section>
  );
};
