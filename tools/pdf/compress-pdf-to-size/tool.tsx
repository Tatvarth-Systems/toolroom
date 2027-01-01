"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { outputName } from "../_kit/file-name";
import { SinglePdf } from "../_kit/pdf-input";
import { ResultPanel, sizeChange, type Outcome } from "../_kit/result-panel";
import { runJob } from "../_kit/run-job";
import type { OpenPdf } from "../_kit/types";
import type { Task } from "../_kit/use-task";
import { fitAsPictures } from "./fit-pictures";
import { limitText, readLimit, STEPS } from "./steps";

const UNITS = [
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
] as const;

type Unit = (typeof UNITS)[number]["value"];

/** Limits that forms and mail services ask for most. */
const PRESETS: { size: string; unit: Unit }[] = [
  { size: "100", unit: "KB" },
  { size: "200", unit: "KB" },
  { size: "500", unit: "KB" },
  { size: "1", unit: "MB" },
  { size: "2", unit: "MB" },
  { size: "5", unit: "MB" },
  { size: "10", unit: "MB" },
];

type Input = {
  pdf: OpenPdf;
  limit: number;
  /** The limit in the words of the visitor. */
  wanted: string;
  asPictures: boolean;
  gray: boolean;
};

/** Makes the file fit and says how that went. */
const fit: Task<Input, Outcome> = async (
  { pdf, limit, wanted, asPictures, gray },
  options,
) => {
  const name = outputName(pdf.name, wanted.replace(" ", "").toLowerCase());
  const before = pdf.file.size;
  const { file, fits, step } = await runJob(
    "fit",
    { source: { file: pdf.file, password: pdf.password }, name, limit },
    options,
  );
  if (!fits && asPictures) {
    const drawn = await fitAsPictures(pdf, { limit, gray, name }, options);
    // Pages with little but text can grow when they become pictures.
    if (drawn.file.data.length >= file.data.length)
      return {
        file,
        isGood: false,
        headline: `${limitText(file.data.length)} is the smallest possible here`,
        notes: [
          "Pages as pictures would be even larger, so text stayed text. Leave out pages, or split the file and send it in parts.",
        ],
      };
    return {
      file: drawn.file,
      isGood: drawn.fits,
      headline: drawn.fits
        ? `Fits into ${wanted}`
        : `${limitText(drawn.file.data.length)} is the smallest possible here`,
      notes: [
        drawn.fits
          ? `Pages are pictures with ${drawn.dpi} dots per inch. ${sizeChange(before, drawn.file.data.length)}.`
          : "Leave out pages, or split the file and send it in parts.",
      ],
    };
  }
  const settings = step === undefined ? undefined : STEPS[step];
  return {
    file,
    isGood: fits,
    headline: fits ? `Fits into ${wanted}` : `Still above ${wanted}`,
    notes: fits
      ? [
          settings
            ? `Pictures were brought down to about ${settings.dpi} dots per inch where they had clearly more. Text you can select is untouched. ${sizeChange(before, file.data.length)}.`
            : before <= limit
              ? "Your file was within the limit already, so its pictures weren't touched."
              : "Packing it more tightly was enough. No picture lost quality.",
        ]
      : [
          `${limitText(file.data.length)} is the smallest while text stays text. The rest is fonts, text, drawings, and pictures of kinds that are left alone, such as black and white scans.`,
        ],
  };
};

/** Limit and result for one opened file. */
const Fitter = ({ pdf }: { pdf: OpenPdf }) => {
  const [size, setSize] = useState("500");
  const [unit, setUnit] = useState<Unit>("KB");
  const [asPictures, setAsPictures] = useState(false);
  const [gray, setGray] = useState(false);
  const limit = readLimit(size, unit);
  const input = useMemo(
    (): Input | null =>
      limit
        ? { pdf, limit, wanted: `${size.trim()} ${unit}`, asPictures, gray }
        : null,
    [pdf, limit, size, unit, asPictures, gray],
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <NumberField
          label="Largest size allowed"
          value={size}
          onChange={setSize}
          error={
            size.trim() && !limit ? "Type a size, such as 200." : undefined
          }
          className="w-44"
        />
        <SegmentedControl
          label="Unit"
          options={UNITS}
          value={unit}
          onChange={setUnit}
        />
      </div>
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Common limits"
      >
        {PRESETS.map((preset) => (
          <Button
            key={`${preset.size} ${preset.unit}`}
            variant="secondary"
            size="sm"
            aria-pressed={preset.size === size && preset.unit === unit}
            onClick={() => {
              setSize(preset.size);
              setUnit(preset.unit);
            }}
          >
            {preset.size} {preset.unit}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Checkbox
          label="If nothing else fits, turn pages into pictures (text can't be selected afterwards)"
          checked={asPictures}
          onChange={(event) => setAsPictures(event.target.checked)}
        />
        {asPictures && (
          <Checkbox
            label="Gray instead of color"
            checked={gray}
            onChange={(event) => setGray(event.target.checked)}
          />
        )}
      </div>
      <ResultPanel
        pdf={pdf}
        input={input}
        task={fit}
        label="Make it fit"
        busyLabel="Trying settings"
      >
        {({ isGood }) =>
          !isGood &&
          !asPictures && (
            <Button variant="secondary" onClick={() => setAsPictures(true)}>
              Allow pages as pictures
            </Button>
          )
        }
      </ResultPanel>
    </div>
  );
};

/** Compress PDF to size: finds the best quality that stays below a limit. */
const CompressPdfToSize = () => (
  <SinglePdf title="Drop the PDF that is too large" sample="photos">
    {(pdf) => <Fitter key={pdf.id} pdf={pdf} />}
  </SinglePdf>
);

export default CompressPdfToSize;
