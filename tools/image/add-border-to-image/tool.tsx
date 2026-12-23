"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import type { Frame } from "../_kit/frame";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import { FRAMES, nameOf, PLAIN_FRAME } from "./logic";

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#6b7280", label: "Gray" },
  { value: "#b91c1c", label: "Red" },
  { value: "#1d4ed8", label: "Blue" },
] as const;

/** Add Border to Image: puts a frame around one or many pictures. */
const AddBorderToImage = () => {
  const pictures = usePictures({ preview: 1200 });
  const [chosen, setChosen] = useState<number>();
  const [frame, setFrame] = useState<Frame>(PLAIN_FRAME);
  const [format, setFormat] = useState<FormatChoice>("same");

  /** Changes some of the settings. */
  const change = (next: Partial<Frame>) =>
    setFrame((now) => ({ ...now, ...next }));

  const results = useResults(pictures.entries, ({ look }) => ({
    dress: { frame },
    format,
    quality: fineQuality(format, look.format),
  }));
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const current = nameOf(frame);

  if (!pictures.entries.length)
    return <PictureDrop pictures={pictures} title="Drop pictures to frame" />;

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Ready-made borders"
        className="flex gap-3 overflow-x-auto p-1 pb-2"
      >
        {FRAMES.map(({ name, frame: ready }) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === current}
            onClick={() => setFrame(ready)}
            className="w-24 shrink-0 cursor-pointer space-y-1 rounded-md text-xs"
          >
            <span
              className={cn(
                "flex h-20 items-center justify-center rounded-md border border-border bg-surface-muted p-2",
                name === current && "border-accent ring-2 ring-accent",
              )}
            >
              {shown?.look.preview && (
                <DressedCanvas
                  picture={shown.look.preview}
                  size={shown.look}
                  outfit={{ dress: { frame: ready } }}
                  label=""
                />
              )}
            </span>
            <span
              className={cn(
                "block",
                name === current ? "font-medium" : "text-muted",
              )}
            >
              {name}
            </span>
          </button>
        ))}
      </div>
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress: { frame } }}
          />
        </PreviewBox>
      )}
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Slider
          label="Border"
          unit="%"
          min={0}
          max={30}
          step={0.2}
          value={frame.width}
          onChange={(width) => change({ width })}
        />
        <Slider
          label="More room at the bottom"
          unit="%"
          min={0}
          max={40}
          value={frame.bottom}
          onChange={(bottom) => change({ bottom })}
        />
        <Slider
          label="Inner line"
          unit="%"
          min={0}
          max={15}
          step={0.1}
          value={frame.line}
          onChange={(line) => change({ line })}
        />
        <Slider
          label="Rounded corners"
          unit="%"
          min={0}
          max={50}
          value={frame.round}
          onChange={(round) => change({ round })}
        />
      </div>
      <OptionBar>
        <ColorChoice
          label="Border"
          value={frame.color}
          colors={COLORS}
          onChange={(color) => change({ color })}
        />
        {frame.line > 0 && (
          <ColorChoice
            label="Inner line"
            value={frame.lineColor}
            colors={COLORS}
            onChange={(lineColor) => change({ lineColor })}
          />
        )}
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="border"
        zipName="pictures-with-border.zip"
        selected={shown?.id}
        onSelect={setChosen}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default AddBorderToImage;
