"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import type { Made } from "../_kit/make";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import { useWarmUp } from "../_kit/use-warm-up";
import { readLimit, type Unit } from "./logic";

const UNITS = [
  { value: "KB", label: "KB" },
  { value: "MB", label: "MB" },
] as const satisfies readonly { value: Unit; label: string }[];

const COMMON: readonly { size: string; unit: Unit }[] = [
  ...["20", "50", "100", "200", "500"].map((size) => ({
    size,
    unit: "KB" as const,
  })),
  { size: "1", unit: "MB" },
  { size: "2", unit: "MB" },
];

/** Says how the size was reached. */
const explain = (made: Made) => (
  <p>
    {made.kept
      ? "Already within the limit, so the picture is unchanged. Hidden details such as the location were taken out."
      : made.padded
        ? "Filled up with empty data to reach the smallest size allowed. The picture is at its best quality."
        : made.quality < 40
          ? `Quality ${made.quality} of 100. That is visibly rough, so check it before you use it.`
          : `Quality ${made.quality} of 100.`}
  </p>
);

/** Compress Image to Size: finds the best version of a picture below a file size. */
const CompressImageToSize = () => {
  const pictures = usePictures();
  useWarmUp();
  const [most, setMost] = useState("50");
  const [least, setLeast] = useState("");
  const [unit, setUnit] = useState<Unit>("KB");
  const [keepPixels, setKeepPixels] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("jpg");
  const limit = readLimit(most, least, unit);

  const results = useResults(pictures.entries, () =>
    limit.most
      ? {
          format,
          quality: 75,
          limit: { most: limit.most, least: limit.least, keepPixels },
        }
      : undefined,
  );

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop the pictures that are too large"
      />
    );

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="grid gap-4 sm:grid-cols-2 lg:max-w-xl">
          <NumberField
            label="Largest file size"
            suffix={unit}
            value={most}
            error={limit.errors.most}
            onChange={setMost}
          />
          <NumberField
            label="Smallest file size, if there is one"
            suffix={unit}
            value={least}
            placeholder="None"
            error={limit.errors.least}
            onChange={setLeast}
          />
        </div>
        <div
          role="group"
          aria-label="Common limits"
          className="flex flex-wrap gap-2"
        >
          {COMMON.map((option) => (
            <Button
              key={`${option.size}${option.unit}`}
              variant="secondary"
              size="sm"
              aria-pressed={option.size === most && option.unit === unit}
              className="aria-pressed:border-accent aria-pressed:bg-accent-soft"
              onClick={() => {
                setMost(option.size);
                setUnit(option.unit);
                setLeast("");
              }}
            >
              {option.size} {option.unit}
            </Button>
          ))}
        </div>
      </div>
      <OptionBar>
        <InlineSelect
          label="Unit"
          value={unit}
          options={UNITS}
          onChange={setUnit}
        />
        <FormatSelect value={format} onChange={setFormat} without={["avif"]} />
        <Checkbox
          label="Keep width and height"
          checked={keepPixels}
          onChange={(event) => setKeepPixels(event.target.checked)}
        />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix={`under-${most}${unit.toLowerCase()}`}
        zipName="pictures-within-limit.zip"
        note={explain}
        hint={limit.most ? undefined : "Enter the largest size first."}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default CompressImageToSize;
