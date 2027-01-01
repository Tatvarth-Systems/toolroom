"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { FormatSelect, QualitySlider } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import { readOrder, type Settings } from "./logic";

const MODES = [
  { value: "pixels", label: "Pixels" },
  { value: "percent", label: "Percent" },
  { value: "print", label: "Print size" },
] as const;

const UNITS = [
  { value: "cm", label: "cm" },
  { value: "mm", label: "mm" },
  { value: "in", label: "inches" },
] as const;

const FITS = [
  { value: "inside", label: "Stay inside, keep everything" },
  { value: "fill", label: "Fill, cut off what sticks out" },
  { value: "pad", label: "Exact size, white edges" },
  { value: "stretch", label: "Stretch" },
] as const;

const COMMON = [
  { value: "", label: "Choose…" },
  { value: "1080x1080", label: "Square post, 1080 × 1080" },
  { value: "1080x1350", label: "Portrait post, 1080 × 1350" },
  { value: "1080x1920", label: "Story or reel, 1080 × 1920" },
  { value: "1200x630", label: "Link preview, 1200 × 630" },
  { value: "1280x720", label: "Video thumbnail, 1280 × 720" },
  { value: "1920x1080", label: "Full HD screen, 1920 × 1080" },
  { value: "1600x", label: "Website photo, 1600 wide" },
  { value: "1000x", label: "Email photo, 1000 wide" },
] as const;

/** Image Resizer: gives one or many pictures a new size in pixels, percent or on paper. */
const ImageResizer = () => {
  const pictures = usePictures();
  const [settings, setSettings] = useState<Settings>({
    mode: "pixels",
    width: "1200",
    height: "",
    percent: "50",
    unit: "cm",
    dpi: "300",
    fit: "inside",
    enlarge: false,
  });
  const [format, setFormat] = useState<FormatChoice>("same");
  const [quality, setQuality] = useState(85);
  const { resize, dpi, errors } = readOrder(settings);
  const { mode, width, height } = settings;

  // These two always meet both numbers, so small pictures are enlarged anyway.
  const reachesBoth =
    Boolean(width && height) &&
    (settings.fit === "fill" || settings.fit === "stretch");

  /** Changes some of the settings. */
  const change = (part: Partial<Settings>) =>
    setSettings((current) => ({ ...current, ...part }));
  /** Switches the way of measuring, with a size that makes sense there. */
  const switchMode = (next: Settings["mode"]) => {
    if (next === mode) return;
    change({
      mode: next,
      ...(next === "print" && { width: "15", height: "10", fit: "fill" }),
      ...(next === "pixels" && { width: "1200", height: "", fit: "inside" }),
    });
  };

  const results = useResults(
    pictures.entries,
    ({ look }) =>
      resize && {
        resize,
        dpi,
        format,
        // At 100 a PNG keeps all of its colors.
        quality:
          format === "png" || (format === "same" && look.format === "PNG")
            ? 100
            : quality,
        ...(settings.fit === "pad" && { background: "#ffffff" }),
      },
  );

  if (!pictures.entries.length)
    return <PictureDrop pictures={pictures} title="Drop pictures to resize" />;

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="Measure in"
        value={mode}
        options={MODES}
        onChange={switchMode}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mode === "percent" ? (
          <NumberField
            label="New size"
            suffix="%"
            value={settings.percent}
            error={errors.percent}
            onChange={(percent) => change({ percent })}
          />
        ) : (
          <>
            <NumberField
              label="Width"
              suffix={mode === "print" ? settings.unit : "px"}
              value={width}
              placeholder="Automatic"
              error={errors.width}
              onChange={(value) => change({ width: value })}
            />
            <NumberField
              label="Height"
              suffix={mode === "print" ? settings.unit : "px"}
              value={height}
              placeholder="Automatic"
              hint="Leave one side empty to keep the shape."
              error={errors.height}
              onChange={(value) => change({ height: value })}
            />
          </>
        )}
        {mode === "print" && (
          <NumberField
            label="Sharpness"
            suffix="dpi"
            value={settings.dpi}
            hint="300 is right for photo prints."
            error={errors.dpi}
            onChange={(value) => change({ dpi: value })}
          />
        )}
        <QualitySlider value={quality} onChange={setQuality} />
      </div>
      <OptionBar>
        {mode === "pixels" && (
          <InlineSelect
            label="Common sizes"
            value={
              COMMON.find(({ value }) => value === `${width}x${height}`)
                ?.value ?? ""
            }
            options={COMMON}
            onChange={(value) => {
              const [across, down] = value.split("x");
              if (value)
                change({
                  width: across,
                  height: down,
                  fit: down ? "fill" : "inside",
                });
            }}
          />
        )}
        {mode === "print" && (
          <InlineSelect
            label="Unit"
            value={settings.unit}
            options={UNITS}
            onChange={(unit) => change({ unit })}
          />
        )}
        {mode !== "percent" && width && height && (
          <InlineSelect
            label="If the shape differs"
            value={settings.fit}
            options={FITS}
            onChange={(fit) => change({ fit })}
          />
        )}
        {mode === "pixels" && !reachesBoth && (
          <Checkbox
            label="Enlarge small pictures"
            checked={settings.enlarge}
            onChange={(event) => change({ enlarge: event.target.checked })}
          />
        )}
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="resized"
        zipName="resized-pictures.zip"
        hint={resize ? undefined : "Enter a size first."}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default ImageResizer;
