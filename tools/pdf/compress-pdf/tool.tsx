"use client";

import { useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { pagesAsPictures } from "../_kit/as-pictures";
import { ChoiceCards } from "../_kit/choice-cards";
import { outputName } from "../_kit/file-name";
import { SinglePdf } from "../_kit/pdf-input";
import { ResultPanel, sizeChange, type Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";

const LEVELS = [
  {
    value: "balanced",
    label: "Balanced",
    hint: "Good on screens and office printers. Pictures at about 150 dpi.",
    settings: { dpi: 150, quality: 0.72 },
  },
  {
    value: "light",
    label: "High quality",
    hint: "For careful printing. Pictures at about 220 dpi.",
    settings: { dpi: 220, quality: 0.82 },
  },
  {
    value: "strong",
    label: "Smallest",
    hint: "Pictures get visibly softer. Up to 96 dpi.",
    settings: { dpi: 96, quality: 0.5 },
  },
  {
    value: "lossless",
    label: "No quality loss",
    hint: "Pictures stay untouched. Only leftovers and loose packing go.",
    settings: undefined,
  },
  {
    value: "pictures",
    label: "Pages as pictures",
    hint: "Last resort. Text can't be selected or searched afterwards.",
    settings: undefined,
  },
] as const;

type Level = (typeof LEVELS)[number]["value"];

const DPI_OPTIONS = [
  { value: "100", label: "100 dpi" },
  { value: "150", label: "150 dpi" },
  { value: "200", label: "200 dpi" },
] as const;

/** A new size has to be below this share of the old one to count as a success. */
const WORTH_IT = 0.97;

type Input = { pdf: OpenPdf; level: Level; dpi: number; gray: boolean };

/** Makes the smaller file and says what came of it. */
const compress: Task<Input, Outcome> = async (
  { pdf, level, dpi, gray },
  options,
) => {
  const name = outputName(pdf.name, "compressed");
  const before = pdf.file.size;
  /** Puts the result into words. */
  const describe = (file: Outcome["file"], notes: string[]): Outcome => {
    const isGood = file.data.length < before * WORTH_IT;
    return {
      file,
      isGood,
      headline: isGood
        ? sizeChange(before, file.data.length)
        : "Your original is already packed tightly",
      notes: isGood
        ? notes
        : [
            "This setting saves next to nothing, so keep the original or try a stronger one.",
          ],
    };
  };
  if (level === "pictures")
    return describe(
      await pagesAsPictures(pdf, { dpi, gray, quality: 0.6 }, name, options),
      ["Every page is a picture now. Links and form fields are gone."],
    );
  const { file, pictures, changed } = await runJob(
    "compress",
    {
      source: { file: pdf.file, password: pdf.password },
      name,
      settings: LEVELS.find(({ value }) => value === level)!.settings,
    },
    options,
  );
  return describe(file, [
    level === "lossless"
      ? "Every picture is exactly as it was."
      : changed
        ? `${changed} of ${pluralize(pictures, "picture")} made smaller. Everything else is untouched.`
        : "No picture had to change.",
  ]);
};

/** Settings and result for one opened file. */
const Compressor = ({ pdf }: { pdf: OpenPdf }) => {
  const [level, setLevel] = useState<Level>("balanced");
  const [dpi, setDpi] = useState<"100" | "150" | "200">("150");
  const [gray, setGray] = useState(false);
  const input = useMemo(
    (): Input => ({ pdf, level, dpi: Number(dpi), gray }),
    [pdf, level, dpi, gray],
  );
  return (
    <div className="space-y-4">
      <ChoiceCards
        label="How to compress"
        value={level}
        options={LEVELS}
        onChange={setLevel}
      />
      {level === "pictures" && (
        <OptionBar>
          <InlineSelect
            label="Sharpness"
            value={dpi}
            options={DPI_OPTIONS}
            onChange={setDpi}
          />
          <Checkbox
            label="Gray instead of color"
            checked={gray}
            onChange={(event) => setGray(event.target.checked)}
          />
        </OptionBar>
      )}
      <ResultPanel
        pdf={pdf}
        input={input}
        task={compress}
        label="Compress PDF"
        busyLabel={
          level === "pictures"
            ? "Drawing pages"
            : "Working through the pictures"
        }
      />
    </div>
  );
};

/** Compress PDF: makes pictures smaller, or whole pages into pictures, and shows the result beside the original. */
const CompressPdf = () => (
  <SinglePdf title="Drop the PDF to make smaller" sample="photos">
    {(pdf) => <Compressor key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default CompressPdf;
