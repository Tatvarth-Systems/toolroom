"use client";

import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadBlob, downloadText } from "@/lib/download";
import { exactSvgUrl, loadSvg } from "@/tools/design/_kit/draw-svg";

import { asSubscript } from "./formula";
import type { Picture, StructureFacts } from "./structures";

/** Pixels of the PNG for each unit of the drawing: sharp in a printed report. */
const SCALE = 6;
/** Longest side of the PNG; phones refuse larger canvases. */
const LONGEST = 4000;

/** Draws a structure as a PNG on white. */
const toPng = async ({ svg, width, height }: Picture): Promise<Blob> => {
  const image = await loadSvg(svg, exactSvgUrl);
  const scale = Math.min(SCALE, LONGEST / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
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

/** Buttons that save a structure as PNG, SVG and MOL file. */
export const StructureDownloads = ({
  picture,
  molfile,
  filename,
}: {
  picture: Picture;
  molfile: string;
  filename: string;
}) => {
  const [hasFailed, setHasFailed] = useState(false);

  /** Saves the PNG, or says so if the browser can't make one. */
  const savePng = async () => {
    try {
      downloadBlob(await toPng(picture), `${filename}.png`);
      setHasFailed(false);
    } catch {
      setHasFailed(true);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => void savePng()}>
          <Download aria-hidden="true" />
          PNG
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            downloadText(picture.svg, `${filename}.svg`, "image/svg+xml")
          }
        >
          <Download aria-hidden="true" />
          SVG
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            downloadText(molfile, `${filename}.mol`, "chemical/x-mdl-molfile")
          }
        >
          <Download aria-hidden="true" />
          MOL file
        </Button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm text-danger">
          Your browser couldn’t make the picture. Save the SVG instead.
        </p>
      )}
    </div>
  );
};

/** Shows a drawn structure as an image, so nothing in it can run. */
export const StructureImage = ({
  picture,
  alt,
}: {
  picture: Picture;
  alt: string;
}) => (
  // eslint-disable-next-line @next/next/no-img-element -- drawn here, nothing to optimise
  <img
    src={exactSvgUrl(picture.svg)}
    alt={alt}
    className="mx-auto h-56 w-full rounded border border-border bg-white object-contain p-2"
  />
);

/** Writes formula and charge for reading, such as H₄N⁺. */
export const prettyFormula = ({ formula, charge }: StructureFacts): string => {
  const size = Math.abs(charge);
  const digits = [...(size > 1 ? String(size) : "")]
    .map((digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)])
    .join("");
  return `${asSubscript(formula)}${charge ? `${digits}${charge > 0 ? "⁺" : "⁻"}` : ""}`;
};

/** Lists what to look at again in a structure. */
export const structureWarnings = (facts: StructureFacts): string[] => [
  ...(facts.crowded.length
    ? [`Too many bonds on ${facts.crowded.join(" and ")}. Check the structure.`]
    : []),
  ...(facts.hasPlaceholder
    ? ["A placeholder atom has no mass, so there is no formula."]
    : []),
  ...(facts.hasIsotope
    ? ["Marked isotopes are drawn, but the mass is that of the usual mixture."]
    : []),
];
