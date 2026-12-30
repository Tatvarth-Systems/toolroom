"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob, downloadText } from "@/lib/download";
import { qrGrid, qrPath, qrSvg } from "@/lib/qr";
import { qrPng } from "@/tools/business/qr-code-generator/png";

/** QR code of a link, with buttons to save it as a picture. */
export const LinkQr = ({
  value,
  label,
  filename,
}: {
  value: string;
  label: string;
  /** Name of the saved file without its ending. */
  filename: string;
}) => {
  const [failed, setFailed] = useState(false);
  const grid = useMemo(() => {
    try {
      return qrGrid(value);
    } catch {
      // The library throws when the text is longer than the largest code can hold.
      return undefined;
    }
  }, [value]);

  if (!grid)
    return (
      <p className="text-sm text-muted">
        This is too long for a QR code. Shorten the message.
      </p>
    );

  /** Saves the code as a PNG, or says so if the browser can't make one. */
  const savePng = async () => {
    try {
      downloadBlob(await qrPng(grid, "#000000", "#ffffff"), `${filename}.png`);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${grid.length} ${grid.length}`}
        role="img"
        aria-label={label}
        shapeRendering="crispEdges"
        className="mx-auto block w-full max-w-64 rounded-lg border border-border"
      >
        <rect width={grid.length} height={grid.length} fill="#fff" />
        <path d={qrPath(grid)} fill="#000" />
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => void savePng()}>
          <Download aria-hidden="true" />
          PNG
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            downloadText(qrSvg(grid), `${filename}.svg`, "image/svg+xml")
          }
        >
          <Download aria-hidden="true" />
          SVG for print
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-danger">
          Your browser couldn’t make the picture. Try the SVG instead.
        </p>
      )}
    </div>
  );
};
