"use client";

import { useState } from "react";
import { Maximize } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { reshapeRect, snapRect } from "../_kit/crop-rect";
import { DressedCanvas } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { PictureCropper } from "../_kit/picture-cropper";
import { SaveOne } from "../_kit/save-one";
import { SinglePicture } from "../_kit/single-picture";
import { centerCrop, wholeOf, type Rect } from "../_kit/size-plan";
import type { OpenPicture } from "../_kit/use-pictures";

const SHAPES = [
  { value: "circle", label: "Circle" },
  { value: "square", label: "Rounded square" },
  { value: "free", label: "Rounded corners" },
] as const;

type Shape = (typeof SHAPES)[number]["value"];

const SIZES = [
  { value: "0", label: "As cropped" },
  { value: "1024", label: "1024 pixels" },
  { value: "512", label: "512 pixels" },
  { value: "400", label: "400 pixels" },
  { value: "256", label: "256 pixels" },
  { value: "128", label: "128 pixels" },
] as const;

type Side = (typeof SIZES)[number]["value"];

const COLORS = [
  { value: "#ffffff", label: "White" },
  { value: "#111827", label: "Black" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#2563eb", label: "Blue" },
] as const;

/** Darkens what lies outside of the shape but inside of the marked area. */
const ShapeGuide = ({ rect, round }: { rect: Rect; round: number }) => {
  const radius = (Math.min(rect.width, rect.height) * round) / 200;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-0 shadow-[0_0_0_9999px_rgb(0_0_0/0.5)] outline-1 outline-white/80"
        style={{
          borderRadius: `${(radius / rect.width) * 100}% / ${(radius / rect.height) * 100}%`,
        }}
      />
    </div>
  );
};

/** Marks the part of one opened picture that is cut to a shape. */
const Cutter = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const [shape, setShape] = useState<Shape>("circle");
  const [rect, setRect] = useState<Rect>(() => centerCrop(size, 1));
  const [corners, setCorners] = useState(30);
  const [ring, setRing] = useState(0);
  const [ringColor, setRingColor] = useState("#ffffff");
  const [side, setSide] = useState<Side>("0");
  const [format, setFormat] = useState<FormatChoice>("png");
  const [background, setBackground] = useState("#ffffff");
  const round = shape === "circle" ? 100 : corners;
  const crop = snapRect(rect, size);
  const longest = Number(side);
  const outfit = { crop, dress: { shape: { round, ring, ringColor } } };

  /** Switches the shape. Leaving the free one makes the area square again. */
  const pick = (next: Shape) => {
    setShape(next);
    if (next === "free") setRect(wholeOf(size));
    else if (shape === "free") setRect(reshapeRect(rect, 1, size));
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={pick}
          className="flex-wrap"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setRect(shape === "free" ? wholeOf(size) : centerCrop(size, 1))
          }
        >
          <Maximize aria-hidden="true" />
          As large as possible
        </Button>
      </div>
      <PictureCropper
        picture={look.preview}
        size={size}
        rect={rect}
        ratio={shape === "free" ? undefined : 1}
        onChange={setRect}
      >
        <ShapeGuide rect={rect} round={round} />
      </PictureCropper>
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex size-36 shrink-0 items-center justify-center">
          <DressedCanvas picture={look.preview} size={size} outfit={outfit} />
        </div>
        <div className="grid min-w-56 flex-1 gap-4 sm:grid-cols-2">
          {shape !== "circle" && (
            <Slider
              label="Roundness"
              unit="%"
              min={0}
              max={100}
              value={corners}
              onChange={setCorners}
            />
          )}
          <Slider
            label="Ring"
            unit="%"
            min={0}
            max={15}
            step={0.5}
            value={ring}
            onChange={setRing}
          />
          {ring > 0 && (
            <ColorChoice
              label="Ring color"
              value={ringColor}
              colors={COLORS}
              onChange={setRingColor}
            />
          )}
        </div>
      </div>
      <OptionBar>
        <InlineSelect
          label="Longest side"
          value={side}
          options={SIZES}
          onChange={setSide}
        />
        <FormatSelect
          value={format}
          onChange={setFormat}
          without={["same", "avif"]}
        />
        {format === "jpg" && (
          <ColorChoice
            label="Corners"
            value={background}
            colors={COLORS}
            onChange={setBackground}
          />
        )}
      </OptionBar>
      <SaveOne
        picture={picture}
        recipe={{
          ...outfit,
          format,
          quality: format === "png" ? 100 : 92,
          // A JPG can't be see-through, so its corners need a color.
          ...(format === "jpg" && { background }),
          ...(longest && {
            resize: {
              by: "box",
              width: longest,
              height: longest,
              fit: "inside",
              enlarge: true,
            },
          }),
        }}
        suffix={shape === "circle" ? "circle" : "rounded"}
        onClear={clear}
      />
    </div>
  );
};

/** Circle Crop: cuts a picture to a circle or gives it rounded corners. */
const CircleCrop = () => (
  <SinglePicture title="Drop the picture to cut round">
    {(picture, clear) => (
      <Cutter key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default CircleCrop;
