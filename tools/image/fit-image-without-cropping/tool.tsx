"use client";

import { useState } from "react";

import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import type { Backdrop } from "../_kit/backdrop";
import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import type { Recipe } from "../_kit/make";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import { readWhole } from "../_kit/whole-number";

const SHAPES = [
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait post" },
  { value: "3:4", label: "3:4, portrait" },
  { value: "9:16", label: "9:16, story" },
  { value: "16:9", label: "16:9, wide" },
  { value: "3:2", label: "3:2, 6 × 4 in print" },
  { value: "2:3", label: "2:3, 4 × 6 in print" },
  { value: "own", label: "My own pixels" },
] as const;

const FILLS = [
  { value: "blur", label: "Blurred photo" },
  { value: "edge", label: "Matching color" },
  { value: "color", label: "One color" },
] as const;

const SIZES = [
  { value: "0", label: "As large as needed" },
  { value: "1080", label: "1080 pixels" },
  { value: "1920", label: "1920 pixels" },
  { value: "2160", label: "2160 pixels" },
] as const;

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#e5e7eb", label: "Light gray" },
] as const;

/** Largest side that can be typed. */
const MOST = 8000;

/** Fit Image Without Cropping: brings pictures to a shape by filling the space around them. */
const FitImage = () => {
  const pictures = usePictures({ preview: 1200 });
  const [chosen, setChosen] = useState<number>();
  const [shape, setShape] = useState<(typeof SHAPES)[number]["value"]>("1:1");
  const [typed, setTyped] = useState({ width: "1200", height: "630" });
  const [fill, setFill] = useState<(typeof FILLS)[number]["value"]>("blur");
  const [strength, setStrength] = useState(50);
  const [dark, setDark] = useState(10);
  const [color, setColor] = useState("#ffffff");
  const [space, setSpace] = useState(0);
  const [round, setRound] = useState(0);
  const [side, setSide] = useState<(typeof SIZES)[number]["value"]>("0");
  const [format, setFormat] = useState<FormatChoice>("same");

  const width = readWhole(typed.width, 16, MOST);
  const height = readWhole(typed.height, 16, MOST);
  const [across, down] =
    shape === "own"
      ? [width.value, height.value]
      : shape.split(":").map(Number);
  const longest = Number(side);
  const backdrop: Backdrop | undefined =
    across && down
      ? {
          ratio: across / down,
          space,
          round,
          fill:
            fill === "blur"
              ? { kind: "blur", strength, dark }
              : { kind: "color", ...(fill === "color" && { color }) },
        }
      : undefined;
  /** Brings the result to the pixels asked for. */
  const resize = (): Recipe["resize"] => {
    if (!across || !down || (shape !== "own" && !longest)) return undefined;
    const scale = shape === "own" ? 1 : longest / Math.max(across, down);
    return {
      by: "box",
      width: Math.round(across * scale),
      height: Math.round(down * scale),
      // The shape already fits, so nothing is distorted by more than a pixel.
      fit: "stretch",
      enlarge: true,
    };
  };

  const results = useResults(
    pictures.entries,
    ({ look }) =>
      backdrop && {
        dress: { backdrop },
        resize: resize(),
        format,
        quality: fineQuality(format, look.format),
      },
  );
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop pictures to fit into a shape"
      />
    );

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={setShape}
        />
        {shape !== "own" && (
          <InlineSelect
            label="Longest side"
            value={side}
            options={SIZES}
            onChange={setSide}
          />
        )}
      </OptionBar>
      {shape === "own" && (
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberField
            label="Width"
            suffix="px"
            value={typed.width}
            error={width.error}
            onChange={(text) => setTyped({ ...typed, width: text })}
          />
          <NumberField
            label="Height"
            suffix="px"
            value={typed.height}
            error={height.error}
            onChange={(text) => setTyped({ ...typed, height: text })}
          />
        </div>
      )}
      <SegmentedControl
        label="What fills the space"
        value={fill}
        options={FILLS}
        onChange={setFill}
        className="flex-wrap"
      />
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress: { backdrop } }}
          />
        </PreviewBox>
      )}
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {fill === "blur" && (
          <>
            <Slider
              label="Blur"
              unit="%"
              min={10}
              max={100}
              step={10}
              value={strength}
              onChange={setStrength}
            />
            <Slider
              label="Darken the blur"
              unit="%"
              min={0}
              max={70}
              step={5}
              value={dark}
              onChange={setDark}
            />
          </>
        )}
        <Slider
          label="Space on all sides"
          unit="%"
          min={0}
          max={30}
          value={space}
          onChange={setSpace}
        />
        <Slider
          label="Rounded corners"
          unit="%"
          min={0}
          max={25}
          value={round}
          onChange={setRound}
        />
      </div>
      <OptionBar>
        {fill === "color" && (
          <ColorChoice
            label="Color"
            value={color}
            colors={COLORS}
            onChange={setColor}
          />
        )}
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="fitted"
        zipName="fitted-pictures.zip"
        selected={shown?.id}
        onSelect={setChosen}
        hint={backdrop ? undefined : "Enter width and height first."}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default FitImage;
