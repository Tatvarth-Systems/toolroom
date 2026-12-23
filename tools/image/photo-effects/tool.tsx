"use client";

import { useEffect, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { OptionBar } from "@/tools/data/_table/controls";
import { Slider } from "@/tools/design/_kit/slider";
import { ColorChoice } from "@/tools/pdf/_marks/color-choice";

import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { EFFECTS, startEffect, type Effect } from "../_kit/effects";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { makeSampleFile } from "../_kit/sample";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";

const DARKS = [
  { value: "#111827", label: "Black" },
  { value: "#4c1d95", label: "Purple" },
  { value: "#1e3a8a", label: "Navy" },
  { value: "#7f1d1d", label: "Dark red" },
  { value: "#0f380f", label: "Dark green" },
] as const;

const LIGHTS = [
  { value: "#ffffff", label: "White" },
  { value: "#fde68a", label: "Yellow" },
  { value: "#fbcfe8", label: "Pink" },
  { value: "#a7f3d0", label: "Mint" },
  { value: "#9bbc0f", label: "Lime" },
] as const;

/** Makes a small version for the pictures on the buttons. */
const useSmall = (picture?: ImageBitmap): ImageBitmap | undefined => {
  const [small, setSmall] = useState<{ of: ImageBitmap; is: ImageBitmap }>();
  useEffect(() => {
    if (!picture) return;
    let live = true;
    const scale = Math.min(1, 200 / Math.max(picture.width, picture.height));
    createImageBitmap(picture, {
      resizeWidth: Math.max(1, Math.round(picture.width * scale)),
      resizeHeight: Math.max(1, Math.round(picture.height * scale)),
      resizeQuality: "high",
    }).then(
      (is) => live && setSmall({ of: picture, is }),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [picture]);
  return small && small.of === picture ? small.is : undefined;
};

/** Photo Effects: redraws one or many photos as a sketch, cartoon, halftone print and more. */
const PhotoEffects = () => {
  const pictures = usePictures({ preview: 1200 });
  const [chosen, setChosen] = useState<number>();
  const [effect, setEffect] = useState<Effect>(() => startEffect(EFFECTS[0]));
  const [isBefore, setBefore] = useState(false);
  const [format, setFormat] = useState<FormatChoice>("same");

  /** Changes some of the settings. */
  const change = (next: Partial<Effect>) =>
    setEffect((now) => ({ ...now, ...next }));

  const results = useResults(pictures.entries, ({ look }) => ({
    dress: { effect },
    format,
    quality: fineQuality(format, look.format),
  }));
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const small = useSmall(shown?.look.preview);
  const info = EFFECTS.find(({ kind }) => kind === effect.kind)!;

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop photos to give them an effect"
        makeSample={makeSampleFile}
      />
    );

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Effects"
        className="flex gap-3 overflow-x-auto p-1 pb-2"
      >
        {EFFECTS.map((own) => (
          <button
            key={own.kind}
            type="button"
            aria-pressed={own === info}
            onClick={() => setEffect(startEffect(own))}
            className="w-24 shrink-0 cursor-pointer space-y-1 rounded-md text-xs"
          >
            <span
              className={cn(
                "flex h-20 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-muted",
                own === info && "border-accent ring-2 ring-accent",
              )}
            >
              {small && (
                <DressedCanvas
                  picture={small}
                  size={small}
                  outfit={{ dress: { effect: startEffect(own) } }}
                  label=""
                  className="size-full object-cover"
                />
              )}
            </span>
            <span
              className={cn(
                "block",
                own === info ? "font-medium" : "text-muted",
              )}
            >
              {own.name}
            </span>
          </button>
        ))}
      </div>
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress: isBefore ? {} : { effect } }}
          />
        </PreviewBox>
      )}
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {info.size && (
          <Slider
            label={info.size}
            min={1}
            max={100}
            value={effect.size}
            onChange={(size) => change({ size })}
          />
        )}
        <Slider
          label="Strength"
          unit="%"
          min={0}
          max={100}
          value={effect.strength}
          onChange={(strength) => change({ strength })}
        />
      </div>
      <OptionBar>
        {info.extra && (
          <Checkbox
            label={info.extra}
            checked={effect.extra}
            onChange={(event) => change({ extra: event.target.checked })}
          />
        )}
        {info.hasInks && (
          <>
            {!(effect.kind === "halftone" && effect.extra) && (
              <ColorChoice
                label="Dark parts"
                value={effect.dark}
                colors={DARKS}
                onChange={(dark) => change({ dark })}
              />
            )}
            <ColorChoice
              label="Light parts"
              value={effect.light}
              colors={LIGHTS}
              onChange={(light) => change({ light })}
            />
          </>
        )}
        <Checkbox
          label="Show the original"
          checked={isBefore}
          onChange={(event) => setBefore(event.target.checked)}
        />
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix={effect.kind}
        zipName="pictures-with-effect.zip"
        selected={shown?.id}
        onSelect={setChosen}
      />
      <PictureDrop pictures={pictures} title="Add more photos" compact />
    </div>
  );
};

export default PhotoEffects;
