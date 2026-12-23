"use client";

import { useState } from "react";
import { ArrowLeftRight, Maximize } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { reshapeRect, snapRect } from "../_kit/crop-rect";
import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { PictureCropper } from "../_kit/picture-cropper";
import { SaveOne } from "../_kit/save-one";
import { SinglePicture } from "../_kit/single-picture";
import { wholeOf, type Rect, type Size } from "../_kit/size-plan";
import type { OpenPicture } from "../_kit/use-pictures";
import { readWhole } from "../_kit/whole-number";

const SHAPES = [
  { value: "free", label: "Free" },
  { value: "same", label: "Same as picture" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait post" },
  { value: "3:2", label: "3:2, 6 × 4 in print" },
  { value: "4:3", label: "4:3, classic screen" },
  { value: "16:9", label: "16:9, widescreen" },
  { value: "9:16", label: "9:16, story" },
  { value: "35:45", label: "35:45, ID photo" },
  { value: "210:297", label: "A4 page" },
] as const;

type Shape = (typeof SHAPES)[number]["value"];

/** Gives the width of a shape divided by its height. */
const ratioOf = (
  shape: Shape,
  size: Size,
  swapped: boolean,
): number | undefined => {
  if (shape === "free") return undefined;
  const [across, down] =
    shape === "same" ? [size.width, size.height] : shape.split(":").map(Number);
  return swapped ? down / across : across / down;
};

/** Marks the area that stays in one opened picture. */
const Cropper = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const [rect, setRect] = useState<Rect>(() => ({
    x: size.width * 0.1,
    y: size.height * 0.1,
    width: size.width * 0.8,
    height: size.height * 0.8,
  }));
  const [shape, setShape] = useState<Shape>("free");
  const [swapped, setSwapped] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("same");
  /** What is being typed, until it is a number that works. */
  const [typing, setTyping] = useState<{ side: keyof Rect; text: string }>();
  const ratio = ratioOf(shape, size, swapped);
  const crop = snapRect(rect, size);

  /** Switches the shape and fits the area to it. */
  const pick = (next: Shape, turned: boolean) => {
    setShape(next);
    setSwapped(turned);
    const wanted = ratioOf(next, size, turned);
    if (wanted) setRect(reshapeRect(rect, wanted, size));
  };

  /** Takes a typed number for one side. */
  const type = (side: keyof Rect, text: string) => {
    setTyping({ side, text });
    const most = side === "x" || side === "width" ? size.width : size.height;
    const least = side === "x" || side === "y" ? 0 : 1;
    const { value } = readWhole(text, least, most);
    if (value === undefined) return;
    const next = { ...crop, [side]: value };
    if (ratio && side === "width") next.height = value / ratio;
    if (ratio && side === "height") next.width = value * ratio;
    // With a fixed shape, the other side may be too long now.
    if (next.width <= size.width && next.height <= size.height)
      setRect(snapRect(next, size));
  };

  /** Gives a number box for one side of the area. */
  const field = (side: keyof Rect, label: string) => (
    <NumberField
      label={label}
      suffix="px"
      value={typing?.side === side ? typing.text : String(crop[side])}
      onChange={(text) => type(side, text)}
    />
  );

  return (
    <div className="space-y-5">
      <OptionBar>
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={(next) => pick(next, false)}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={!ratio || shape === "1:1"}
          onClick={() => pick(shape, !swapped)}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap sides
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setTyping(undefined);
            setRect(
              ratio ? reshapeRect(wholeOf(size), ratio, size) : wholeOf(size),
            );
          }}
        >
          <Maximize aria-hidden="true" />
          As large as possible
        </Button>
      </OptionBar>
      {look.preview && (
        <PictureCropper
          picture={look.preview}
          size={size}
          rect={rect}
          ratio={ratio}
          onChange={(next) => {
            setTyping(undefined);
            setRect(next);
          }}
        />
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {field("width", "Width")}
        {field("height", "Height")}
        {field("x", "From the left")}
        {field("y", "From the top")}
      </div>
      <SaveOne
        picture={picture}
        recipe={{
          crop,
          format,
          quality:
            format === "png" || (format === "same" && look.format === "PNG")
              ? 100
              : 92,
        }}
        suffix="cropped"
        onClear={clear}
      >
        <FormatSelect value={format} onChange={setFormat} />
      </SaveOne>
    </div>
  );
};

/** Image Cropper: cuts a picture to an area marked by hand, by shape or by exact pixels. */
const ImageCropper = () => (
  <SinglePicture title="Drop the picture to crop">
    {(picture, clear) => (
      <Cropper key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default ImageCropper;
