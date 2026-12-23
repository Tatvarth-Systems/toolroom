"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { snapRect } from "../_kit/crop-rect";
import { stemOf } from "../_kit/formats";
import { MadeView } from "../_kit/made-view";
import { PictureCropper } from "../_kit/picture-cropper";
import { makeSignatureSample } from "../_kit/sample-id";
import { SinglePicture } from "../_kit/single-picture";
import { wholeOf } from "../_kit/size-plan";
import { useJob } from "../_kit/use-job";
import type { OpenPicture } from "../_kit/use-pictures";

const GROUNDS = [
  { value: "png", label: "Transparent PNG" },
  { value: "jpg", label: "White JPG" },
] as const;

const INKS = [
  { value: "#000000", label: "Black" },
  { value: "#1a2f7a", label: "Blue" },
  { value: "own", label: "Another color" },
] as const;

/** Cuts the ink out of one opened picture. */
const Extractor = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const [rect, setRect] = useState(() => wholeOf(size));
  const [strength, setStrength] = useState(60);
  const [format, setFormat] =
    useState<(typeof GROUNDS)[number]["value"]>("png");
  const [ink, setInk] = useState<(typeof INKS)[number]["value"]>("#000000");
  const [own, setOwn] = useState("#0b6b3a");

  const state = useJob(
    "ink",
    {
      file: picture.file,
      page: picture.page,
      recipe: {
        crop: snapRect(rect, size),
        format,
        quality: format === "png" ? 100 : 92,
      },
      ink: { strength, color: ink === "own" ? own : ink },
    },
    `${picture.id}`,
  );

  return (
    <div className="space-y-5">
      {look.preview && (
        <PictureCropper
          picture={look.preview}
          size={size}
          rect={rect}
          onChange={setRect}
        />
      )}
      <SegmentedControl
        label="Background of the new picture"
        value={format}
        options={GROUNDS}
        onChange={setFormat}
      />
      <OptionBar>
        <InlineSelect
          label="Ink"
          value={ink}
          options={INKS}
          onChange={setInk}
        />
        {ink === "own" && (
          <ColorField
            label="Ink color"
            hideLabel
            value={own}
            onChange={setOwn}
          />
        )}
      </OptionBar>
      <div className="max-w-sm">
        <Slider
          label="Keep faint strokes"
          value={strength}
          min={0}
          max={100}
          unit="%"
          onChange={setStrength}
        />
      </div>
      <MadeView
        state={state}
        name={`${stemOf(picture.file.name)}-${format === "png" ? "transparent" : "clean"}`}
      />
      <Button variant="ghost" onClick={clear}>
        <Eraser aria-hidden="true" />
        Another picture
      </Button>
    </div>
  );
};

/** Signature Extractor: takes the paper away from behind a photographed signature. */
const SignatureExtractor = () => (
  <SinglePicture
    title="Drop a photo or scan of a signature"
    makeSample={makeSignatureSample}
  >
    {(picture, clear) => (
      <Extractor key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default SignatureExtractor;
