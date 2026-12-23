"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/tools/design/_kit/slider";

import { guessKeys, type Key } from "../_kit/cut";
import { CutWorkspace } from "../_kit/cut-workspace";
import { PictureDrop } from "../_kit/picture-drop";
import { usePictures, type OpenPicture } from "../_kit/use-pictures";
import { makeLogoSample } from "./sample";

/** Colors found at the edges, kept with the picture they belong to. */
const known = new WeakMap<ImageBitmap, readonly Key[]>();

/** Looks which colors a picture has at its edges. */
const edgeKeys = ({ look: { preview } }: OpenPicture): readonly Key[] => {
  if (!preview) return [];
  let keys = known.get(preview);
  if (!keys) {
    const canvas = document.createElement("canvas");
    canvas.width = preview.width;
    canvas.height = preview.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(preview, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    keys = guessKeys(data, canvas);
    known.set(preview, keys);
  }
  return keys;
};

/** Transparent Background Maker: takes one or more colors away from logos, products and drawings. */
const TransparentBackgroundMaker = () => {
  const pictures = usePictures({ preview: 1600 });
  const [tolerance, setTolerance] = useState(15);
  const [isEverywhere, setEverywhere] = useState(false);
  const [picked, setPicked] = useState<
    Readonly<Record<number, readonly Key[]>>
  >({});

  /** Gives the colors to take away from a picture. */
  const keysOf = (picture: OpenPicture): readonly Key[] =>
    picked[picture.id] ?? edgeKeys(picture);

  if (!pictures.entries.length)
    return (
      <PictureDrop
        pictures={pictures}
        title="Drop a logo, product photo or drawing"
        makeSample={makeLogoSample}
      />
    );

  return (
    <div className="space-y-5">
      <CutWorkspace
        pictures={pictures}
        cutFor={(picture) => ({
          by: "color",
          keys: keysOf(picture),
          tolerance,
          isEverywhere,
        })}
        onPick={(picture, at, color) =>
          setPicked((all) => ({
            ...all,
            [picture.id]: [...keysOf(picture), { color, at }],
          }))
        }
        suffix="transparent"
        zipName="transparent-pictures.zip"
      >
        {(picture) => {
          const keys = keysOf(picture);
          return (
            <div className="space-y-4">
              <div
                role="group"
                aria-label="Colors to remove"
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="text-muted">Colors to remove</span>
                {keys.map(({ color, at }, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-1.5 rounded-md border border-border py-0.5 pl-2 tabular-nums"
                  >
                    <span
                      aria-hidden="true"
                      className="size-4 rounded-sm border border-border-strong"
                      style={{ backgroundColor: color }}
                    />
                    {color} {at ? "picked" : "at the edge"}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Keep ${color}`}
                      onClick={() =>
                        setPicked((all) => ({
                          ...all,
                          [picture.id]: keys.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </span>
                ))}
                {!keys.length && (
                  <span>None yet. Click one in the picture.</span>
                )}
              </div>
              <div className="max-w-sm">
                <Slider
                  label="Tolerance"
                  unit="%"
                  min={1}
                  max={100}
                  value={tolerance}
                  onChange={setTolerance}
                />
              </div>
              <Checkbox
                label="Remove these colors in the whole picture, also inside the subject"
                checked={isEverywhere}
                onChange={(event) => setEverywhere(event.target.checked)}
              />
            </div>
          );
        }}
      </CutWorkspace>
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default TransparentBackgroundMaker;
