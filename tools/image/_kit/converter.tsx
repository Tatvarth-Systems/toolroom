"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { QualitySlider } from "./format-options";
import { FORMAT_LABELS, type SaveFormat } from "./formats";
import type { Made } from "./make";
import { PictureDrop } from "./picture-drop";
import { PictureList } from "./picture-list";
import { usePictures } from "./use-pictures";
import { useResults } from "./use-results";

/** Quality to start with. The formats need different numbers for photos that look alike. */
const START: Record<Exclude<SaveFormat, "png">, number> = {
  jpg: 90,
  webp: 82,
  avif: 75,
};

/** Quality that gives a PNG the full 256 colors of a color list. */
const FEW_COLORS = 90;

/** Explains a file that already had the wanted format. */
const explain = (made: Made) =>
  made.kept && (
    <p>
      This was a {FORMAT_LABELS[made.format]} already. The picture is unchanged,
      and hidden details such as the location were taken out.
    </p>
  );

/** The page of every converter: takes many pictures and saves them in one format, or in a chosen one. */
export const Converter = ({
  to,
  title,
  hint,
  accept,
  makeSample,
  seeThrough = false,
}: {
  /** The formats to save in. With more than one, the visitor chooses. */
  to: readonly [SaveFormat, ...SaveFormat[]];
  title: string;
  hint?: string;
  accept?: string;
  makeSample?: false | (() => Promise<File>);
  /** The pictures may have see-through parts, so a JPG needs a color behind them. */
  seeThrough?: boolean;
}) => {
  const pictures = usePictures();
  const [format, setFormat] = useState<SaveFormat>(to[0]);
  const [qualities, setQualities] = useState(START);
  const [lossless, setLossless] = useState(false);
  const [fewColors, setFewColors] = useState(false);
  const [background, setBackground] = useState("#ffffff");

  const isLossless = format === "webp" && lossless;
  const quality =
    format === "png"
      ? fewColors
        ? FEW_COLORS
        : 100
      : isLossless
        ? 100
        : qualities[format];

  const results = useResults(pictures.entries, () => ({
    format,
    quality,
    keepSame: !(format === "png" && fewColors),
    ...(format === "jpg" && { background }),
  }));

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title={title}
        hint={hint}
        accept={accept}
        makeSample={makeSample}
      />
    );

  return (
    <div className="space-y-5">
      {to.length > 1 && (
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Convert to</p>
          <SegmentedControl
            label="Convert to"
            value={format}
            options={to.map((value) => ({
              value,
              label: FORMAT_LABELS[value],
            }))}
            onChange={setFormat}
          />
        </div>
      )}
      <div className="grid items-end gap-4 md:grid-cols-2">
        {format !== "png" && !isLossless && (
          <QualitySlider
            value={qualities[format]}
            onChange={(value) =>
              setQualities((current) => ({ ...current, [format]: value }))
            }
          />
        )}
        {format === "jpg" && seeThrough && (
          <ColorField
            label="Color behind see-through parts"
            value={background}
            onChange={setBackground}
          />
        )}
        {format === "webp" && (
          <Checkbox
            label="Keep every pixel (lossless, larger for photos)"
            checked={lossless}
            onChange={(event) => setLossless(event.target.checked)}
          />
        )}
        {format === "png" && (
          <Checkbox
            label="Smaller file with up to 256 colors"
            checked={fewColors}
            onChange={(event) => setFewColors(event.target.checked)}
          />
        )}
      </div>
      {format === "avif" && (
        <p className="text-sm text-muted">
          AVIF takes much more work than the other formats. A large photo can
          need a while, above all on a phone.
        </p>
      )}
      <PictureList
        pictures={pictures}
        results={results}
        suffix=""
        zipName={`${format}-pictures.zip`}
        note={explain}
      />
      <PictureDrop
        pictures={pictures}
        title="Add more pictures"
        hint={hint}
        accept={accept}
        compact
      />
    </div>
  );
};
