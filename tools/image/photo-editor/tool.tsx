"use client";

import { useEffect, useRef, useState } from "react";
import {
  CaretsToAxisDashedVertical,
  Eye,
  Redo2,
  RotateCcw,
  RotateCw,
  Undo2,
  WandSparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useHistory } from "@/lib/use-history";
import { cn } from "@/lib/utils";
import { InlineSelect } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";

import { reshapeRect, snapRect } from "../_kit/crop-rect";
import { dressPicture } from "../_kit/dress";
import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { posedSize } from "../_kit/paint";
import { PictureCropper } from "../_kit/picture-cropper";
import { SaveOne } from "../_kit/save-one";
import { SinglePicture } from "../_kit/single-picture";
import type { Size } from "../_kit/size-plan";
import {
  applyTone,
  LOOKS,
  PLAIN_TONE,
  suggestTone,
  type Tone,
} from "../_kit/tone";
import type { OpenPicture } from "../_kit/use-pictures";
import {
  lookOf,
  mirrorEdit,
  toPixels,
  toShares,
  turnEdit,
  UNTOUCHED,
  type Edit,
} from "./logic";

const VIEWS = [
  { value: "color", label: "Light and color" },
  { value: "crop", label: "Crop and turn" },
] as const;

const SHAPES = [
  { value: "free", label: "Free" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:5", label: "4:5, portrait" },
  { value: "3:2", label: "3:2" },
  { value: "2:3", label: "2:3" },
  { value: "4:3", label: "4:3" },
  { value: "16:9", label: "16:9, wide" },
  { value: "9:16", label: "9:16, story" },
] as const;

type Shape = (typeof SHAPES)[number]["value"];

const SLIDERS: readonly {
  title: string;
  sliders: readonly { key: keyof Tone; label: string; min: number }[];
}[] = [
  {
    title: "Light",
    sliders: [
      { key: "brightness", label: "Brightness", min: -100 },
      { key: "contrast", label: "Contrast", min: -100 },
      { key: "highlights", label: "Highlights", min: -100 },
      { key: "shadows", label: "Shadows", min: -100 },
    ],
  },
  {
    title: "Color",
    sliders: [
      { key: "saturation", label: "Saturation", min: -100 },
      { key: "warmth", label: "Warmth", min: -100 },
      { key: "sepia", label: "Sepia", min: 0 },
    ],
  },
  {
    title: "Finish",
    sliders: [
      { key: "sharpness", label: "Sharpness", min: 0 },
      { key: "fade", label: "Fade", min: 0 },
      { key: "vignette", label: "Dark corners", min: 0 },
    ],
  },
];

/** Draws a small version of a picture and gives its pixels. */
const reduce = (picture: ImageBitmap, longest: number) => {
  const scale = longest / Math.max(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
};

/** Shows what a look does to this photo. */
const LookButton = ({
  picture,
  name,
  tone,
  isOn,
  onPick,
}: {
  picture: ImageBitmap;
  name: string;
  tone: Partial<Tone>;
  isOn: boolean;
  onPick: () => void;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    const image = reduce(picture, 140);
    applyTone(image.data, image, { ...PLAIN_TONE, ...tone });
    target.width = image.width;
    target.height = image.height;
    target.getContext("2d")?.putImageData(image, 0, 0);
  }, [picture, tone]);
  return (
    <button
      type="button"
      aria-pressed={isOn}
      onClick={onPick}
      className="w-20 shrink-0 cursor-pointer space-y-1 rounded-md text-xs"
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={cn(
          "h-14 w-20 rounded-md border border-border object-cover",
          isOn && "border-accent ring-2 ring-accent",
        )}
      />
      <span className={cn("block", isOn ? "font-medium" : "text-muted")}>
        {name}
      </span>
    </button>
  );
};

/** Marks the area to keep on the photo as it looks now. */
const CropView = ({
  picture,
  size,
  edit,
  shape,
  onChange,
}: {
  picture: ImageBitmap;
  size: Size;
  edit: Edit;
  shape: Shape;
  onChange: (edit: Edit) => void;
}) => {
  const [posed, setPosed] = useState<ImageBitmap>();
  const key = JSON.stringify([edit.turn, edit.tilt, edit.tone]);
  useEffect(() => {
    let live = true;
    const [turn, tilt, tone] = JSON.parse(key) as [Edit["turn"], number, Tone];
    dressPicture(
      picture,
      { turn, tilt, dress: { tone } },
      picture.width / size.width,
    ).then(
      (made) => live && setPosed(made.transferToImageBitmap()),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [picture, key, size.width]);
  const real = posedSize(size, edit);
  const [across, down] = shape.split(":").map(Number);
  return (
    posed && (
      <PictureCropper
        picture={posed}
        size={real}
        rect={toPixels(edit.area, real)}
        ratio={shape === "free" ? undefined : across / down}
        onChange={(rect) => onChange({ ...edit, area: toShares(rect, real) })}
      />
    )
  );
};

/** Changes light, color and cut of one opened photo. */
const Editor = ({
  picture,
  clear,
}: {
  picture: OpenPicture;
  clear: () => void;
}) => {
  const { look } = picture;
  const { value: edit, change, ...history } = useHistory<Edit>(UNTOUCHED);
  const [view, setView] = useState<"color" | "crop">("color");
  const [shape, setShape] = useState<Shape>("free");
  const [isBefore, setBefore] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("same");
  const { tone, turn, tilt } = edit;
  const real = posedSize(look, edit);
  const crop = edit.area && snapRect(toPixels(edit.area, real), real);
  const outfit = { turn, tilt, crop };

  /** Changes some of the sliders. */
  const setTone = (next: Partial<Tone>, group?: string) =>
    change((now) => ({ ...now, tone: { ...now.tone, ...next } }), group);

  /** Fits the marked area to a shape. */
  const pick = (next: Shape) => {
    setShape(next);
    if (next === "free") return;
    const [across, down] = next.split(":").map(Number);
    const rect = reshapeRect(toPixels(edit.area, real), across / down, real);
    change((now) => ({ ...now, area: toShares(rect, real) }));
  };

  if (!look.preview) return null;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          label="What to change"
          value={view}
          options={VIEWS}
          onChange={setView}
        />
        <span className="ml-auto flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Undo"
            title="Undo"
            disabled={!history.canUndo}
            onClick={history.undo}
          >
            <Undo2 aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Redo"
            title="Redo"
            disabled={!history.canRedo}
            onClick={history.redo}
          >
            <Redo2 aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={edit === UNTOUCHED}
            onClick={() => change(() => UNTOUCHED)}
          >
            Reset
          </Button>
        </span>
      </div>
      {view === "crop" ? (
        <>
          <CropView
            picture={look.preview}
            size={look}
            edit={edit}
            shape={shape}
            onChange={(next) => change(() => next, "crop")}
          />
          <div className="flex flex-wrap items-center gap-2">
            <InlineSelect
              label="Shape"
              value={shape}
              options={SHAPES}
              onChange={pick}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setShape("free");
                change((now) => turnEdit(now, -1));
              }}
            >
              <RotateCcw aria-hidden="true" />
              Left
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setShape("free");
                change((now) => turnEdit(now, 1));
              }}
            >
              <RotateCw aria-hidden="true" />
              Right
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => change(mirrorEdit)}
            >
              <CaretsToAxisDashedVertical aria-hidden="true" />
              Mirror
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={!edit.area}
              onClick={() => {
                setShape("free");
                change((now) => ({ ...now, area: undefined }));
              }}
            >
              Keep everything
            </Button>
          </div>
          <Slider
            label="Straighten"
            unit="°"
            min={-20}
            max={20}
            step={0.1}
            value={tilt}
            onChange={(next) =>
              change((now) => ({ ...now, tilt: next }), "tilt")
            }
          />
        </>
      ) : (
        <>
          <PreviewBox>
            <DressedCanvas
              picture={look.preview}
              size={look}
              outfit={{
                ...outfit,
                dress: { tone: isBefore ? undefined : tone },
              }}
            />
          </PreviewBox>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() =>
                look.preview &&
                setTone(suggestTone(reduce(look.preview, 300).data))
              }
            >
              <WandSparkles aria-hidden="true" />
              Improve light
            </Button>
            <Button
              variant={isBefore ? "secondary" : "ghost"}
              aria-pressed={isBefore}
              onClick={() => setBefore(!isBefore)}
            >
              <Eye aria-hidden="true" />
              Show original colors
            </Button>
          </div>
          <div
            role="group"
            aria-label="Looks"
            className="flex items-start gap-3 overflow-x-auto p-1 pb-2"
          >
            {LOOKS.map(({ name, tone: preset }) => (
              <LookButton
                key={name}
                picture={look.preview!}
                name={name}
                tone={preset}
                isOn={lookOf(tone) === name}
                onPick={() => {
                  setBefore(false);
                  setTone({ ...PLAIN_TONE, ...preset });
                }}
              />
            ))}
          </div>
          <div className="grid gap-x-8 gap-y-5 md:grid-cols-3">
            {SLIDERS.map(({ title, sliders }) => (
              <fieldset key={title} className="min-w-0 space-y-3">
                <legend className="mb-2 text-sm font-semibold">{title}</legend>
                {sliders.map(({ key, label, min }) => (
                  <Slider
                    key={key}
                    label={label}
                    min={min}
                    max={100}
                    value={tone[key]}
                    onChange={(value) => {
                      setBefore(false);
                      setTone({ [key]: value }, key);
                    }}
                  />
                ))}
              </fieldset>
            ))}
          </div>
        </>
      )}
      <SaveOne
        picture={picture}
        recipe={{
          ...outfit,
          dress: { tone },
          format,
          quality: fineQuality(format, look.format),
        }}
        suffix="edited"
        onClear={clear}
      >
        <FormatSelect value={format} onChange={setFormat} />
      </SaveOne>
    </div>
  );
};

/** Photo Editor: changes light, color, look, cut and angle of a photo. */
const PhotoEditor = () => (
  <SinglePicture title="Drop the photo to edit" preview={1200}>
    {(picture, clear) => (
      <Editor key={picture.id} picture={picture} clear={clear} />
    )}
  </SinglePicture>
);

export default PhotoEditor;
