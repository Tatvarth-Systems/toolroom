"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import type { PictureType } from "../_kit/canvas-file";
import type { OutputFile } from "../_kit/document";
import { stem } from "../_kit/file-name";
import { PageChoice, usePageChoice } from "../_kit/page-choice";
import { SinglePdf } from "../_kit/pdf-input";
import { TaskBar } from "../_kit/run-bar";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import type { DrawInput } from "./draw";
import { pixelSize, planLong } from "./logic";

const TYPES = [
  { value: "jpg", label: "JPG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WebP" },
] as const satisfies readonly { value: PictureType; label: string }[];

const DENSITIES = ["72", "100", "150", "200", "300", "600"] as const;

type Density = (typeof DENSITIES)[number];

const QUALITIES = [
  { value: "0.95", label: "Best" },
  { value: "0.85", label: "Good" },
  { value: "0.65", label: "Small file" },
] as const;

type Quality = (typeof QUALITIES)[number]["value"];

/** Draws the pages with code that is loaded when it is first needed. */
const draw: Task<DrawInput, OutputFile[]> = async (input, options) => {
  if (import.meta.env.SSR) return [];
  const { drawPages } = await import("./draw");
  return drawPages(input, options);
};

/** Choices and result for one opened file. */
const PageDrawer = ({ pdf }: { pdf: OpenPdf }) => {
  const count = pdf.sizes.length;
  const choice = usePageChoice(count, count > 1 ? `1-${count}` : "1");
  const [type, setType] = useState<PictureType>("jpg");
  const [density, setDensity] = useState<Density>("150");
  const [quality, setQuality] = useState<Quality>("0.85");
  const [isClear, setIsClear] = useState(false);
  const [joins, setJoins] = useState(false);

  const { pages } = choice;
  const dpi = Number(density);
  const isLong = joins && pages.length > 1;
  const input = useMemo(
    (): DrawInput | null =>
      pages.length
        ? {
            pdf,
            pages,
            type,
            dpi,
            quality: Number(quality),
            isTransparent: isClear && type !== "jpg",
            isLong,
            base: stem(pdf.name),
          }
        : null,
    [pdf, pages, type, dpi, quality, isClear, isLong],
  );
  const first = pdf.sizes[pages[0] ?? 0];
  const long = isLong ? planLong(pdf.sizes, pages, dpi) : undefined;
  const [width, height] = long
    ? [long.width, long.height]
    : pixelSize(first, dpi);

  return (
    <div className="space-y-4">
      {count > 1 && (
        <PageChoice
          pdf={pdf}
          choice={choice}
          label="Pages to save"
          tone="keep"
        />
      )}
      <OptionBar>
        <SegmentedControl
          label="Format"
          options={TYPES}
          value={type}
          onChange={setType}
        />
        <InlineSelect
          label="Sharpness"
          value={density}
          options={DENSITIES.map((value) => {
            const [across, down] = pixelSize(first, Number(value));
            return { value, label: `${value} dpi (${across} × ${down})` };
          })}
          onChange={setDensity}
        />
        {type !== "png" && (
          <InlineSelect
            label="Quality"
            value={quality}
            options={QUALITIES}
            onChange={setQuality}
          />
        )}
        {type !== "jpg" && (
          <Checkbox
            label="No white background"
            checked={isClear}
            onChange={(event) => setIsClear(event.target.checked)}
          />
        )}
        {pages.length > 1 && (
          <Checkbox
            label="Join pages into one long picture"
            checked={joins}
            onChange={(event) => setJoins(event.target.checked)}
          />
        )}
      </OptionBar>
      <TaskBar
        task={draw}
        input={input}
        label={
          pages.length > 1 && !isLong
            ? `Save ${pages.length} pictures`
            : "Save picture"
        }
        busyLabel="Drawing pages"
        zipName={`${stem(pdf.name)}-pictures.zip`}
        hint={
          pages.length
            ? `${pluralize(isLong ? 1 : pages.length, "picture")} of ${width} × ${height} pixels${pages.length > 1 && !isLong ? ", in a ZIP file" : ""}.`
            : "Choose at least one page."
        }
      />
    </div>
  );
};

/** PDF to images: saves pages as JPG, PNG or WebP pictures. */
const PdfToImages = () => (
  <SinglePdf title="Drop the PDF to turn into pictures" warn={false}>
    {(pdf) => <PageDrawer key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default PdfToImages;
