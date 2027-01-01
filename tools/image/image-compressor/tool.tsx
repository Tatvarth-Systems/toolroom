"use client";

import { useMemo, useState } from "react";

import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { CompareView } from "../_kit/compare-view";
import { FormatSelect, QualitySlider } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import type { Made } from "../_kit/make";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { toBlob } from "../_kit/save-pictures";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";

const SIDES = [
  { value: "0", label: "As before" },
  { value: "4096", label: "4096 pixels" },
  { value: "2560", label: "2560 pixels" },
  { value: "1920", label: "1920 pixels" },
  { value: "1280", label: "1280 pixels" },
  { value: "800", label: "800 pixels" },
] as const;

type SideLimit = (typeof SIDES)[number]["value"];

/** Explains a file that was left as it was. */
const explain = (made: Made) =>
  made.kept && (
    <p>
      Already as small as it gets at this quality. The picture is unchanged, and
      hidden details such as the location were taken out.
    </p>
  );

/** Image Compressor: makes one or many pictures smaller and shows each before and after. */
const ImageCompressor = () => {
  const pictures = usePictures();
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<FormatChoice>("same");
  const [side, setSide] = useState<SideLimit>("0");
  const [chosen, setChosen] = useState<number>();
  const longest = Number(side);

  const results = useResults(pictures.entries, () => ({
    format,
    quality,
    fewColors: true,
    keepSmaller: true,
    ...(longest && {
      resize: {
        by: "box",
        width: longest,
        height: longest,
        fit: "inside",
        enlarge: false,
      },
    }),
  }));

  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const made = shown && results.get(shown.id)?.made;
  const after = useMemo(() => made && toBlob(made), [made]);

  if (!pictures.entries.length)
    return (
      <PictureDrop pictures={pictures} title="Drop pictures to make smaller" />
    );

  return (
    <div className="space-y-5">
      <div className="grid items-end gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
        <QualitySlider value={quality} onChange={setQuality} />
        <OptionBar>
          <InlineSelect
            label="Longest side"
            value={side}
            options={SIDES}
            onChange={setSide}
          />
          <FormatSelect value={format} onChange={setFormat} />
        </OptionBar>
      </div>
      {shown && (
        <CompareView
          key={shown.id}
          before={shown.file}
          page={shown.page}
          after={after}
        />
      )}
      <PictureList
        pictures={pictures}
        results={results}
        suffix="compressed"
        zipName="compressed-pictures.zip"
        selected={shown?.id}
        onSelect={setChosen}
        note={explain}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default ImageCompressor;
