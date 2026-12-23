"use client";

import { useState, type ReactNode } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/tools/design/_kit/slider";

import { reshapeRect, snapRect } from "./crop-rect";
import { HeadGuide } from "./head-guide";
import { MadeView } from "./made-view";
import { PictureCropper } from "./picture-cropper";
import { centerCrop, wholeOf, type Rect } from "./size-plan";
import { recipeFor, sizeText, type Target } from "./target";
import { useJob } from "./use-job";
import type { OpenPicture } from "./use-pictures";

/** Marks the part of a picture that a form gets, and makes a file of exactly the size it wants. */
export const FittedPicture = ({
  picture,
  target: wanted,
  name,
  head,
  isWriting = false,
  onClear,
  children,
}: {
  picture: OpenPicture;
  /** Leave out while a typed size is incomplete; the marked area then stays as it is. */
  target?: Target;
  /** Name of the new file without its ending. */
  name: string;
  /** Shows where the head belongs. */
  head?: readonly [low: number, high: number];
  /** For ink on paper, which can be cleaned and must not be cut off. */
  isWriting?: boolean;
  onClear: () => void;
  /** Gets the marked area, for more that can be made from it. */
  children?: (crop: Rect) => ReactNode;
}) => {
  const { look } = picture;
  const size = { width: look.width, height: look.height };
  const [target, setTarget] = useState<Target>(
    wanted ?? { width: 1, height: 1 },
  );
  if (wanted && JSON.stringify(wanted) !== JSON.stringify(target))
    setTarget(wanted);
  const shape = target.width / target.height;
  const [marked, setMarked] = useState<{ rect: Rect; shape?: number }>();
  const [isWhole, setIsWhole] = useState(isWriting);
  const [isClean, setIsClean] = useState(false);
  const [strength, setStrength] = useState(60);
  const isFree = isWhole || isClean;
  const ratio = isFree ? undefined : shape;
  /** Finds the marked area, brought to the shape that is wanted now. */
  const findRect = (): Rect => {
    if (!marked) return ratio ? centerCrop(size, ratio) : wholeOf(size);
    return ratio && marked.shape !== ratio
      ? reshapeRect(marked.rect, ratio, size)
      : marked.rect;
  };
  const rect = findRect();
  const crop = snapRect(rect, size);
  const recipe = recipeFor(target, crop, isFree);
  const source = { file: picture.file, page: picture.page, recipe };

  const plain = useJob(
    "make",
    wanted && !isClean ? source : undefined,
    `${picture.id}`,
  );
  const inked = useJob(
    "ink",
    wanted && isClean
      ? { ...source, ink: { strength, color: "#000000" } }
      : undefined,
    `${picture.id}`,
  );
  const state = isClean ? inked : plain;
  const reach = Math.max(
    crop.width / target.width,
    crop.height / target.height,
  );

  return (
    <div className="space-y-5">
      {look.preview && (
        <PictureCropper
          picture={look.preview}
          size={size}
          rect={rect}
          ratio={ratio}
          onChange={(next) => setMarked({ rect: next, shape: ratio })}
        >
          {head && <HeadGuide head={head} ratio={shape} />}
        </PictureCropper>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {isWriting && (
          <>
            <Checkbox
              label="Keep all of the marked part, with white edges"
              checked={isFree}
              disabled={isClean}
              onChange={(event) => setIsWhole(event.target.checked)}
            />
            <Checkbox
              label="Turn gray paper white and the ink black"
              checked={isClean}
              onChange={(event) => setIsClean(event.target.checked)}
            />
          </>
        )}
        <Button variant="ghost" className="ml-auto" onClick={onClear}>
          <Eraser aria-hidden="true" />
          Another picture
        </Button>
      </div>
      {isClean && (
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
      )}
      <MadeView
        state={state}
        name={name}
        hint={wanted ? undefined : "Enter width and height first."}
      >
        <div className="space-y-1 text-sm text-muted">
          {state.output && sizeText(target) && (
            <p>
              The file size is within the limit of {sizeText(target)}.
              {state.output.padded &&
                " It was filled up with empty data to reach the smallest size."}
            </p>
          )}
          {state.output && state.output.quality < 40 && (
            <p>
              The limit is tight for this many pixels, so look closely before
              you use it.
            </p>
          )}
          {wanted && reach < 0.8 && (
            <p>
              The marked part has only {crop.width} × {crop.height} pixels and
              is being enlarged. A larger photo looks sharper.
            </p>
          )}
        </div>
      </MadeView>
      {children?.(crop)}
    </div>
  );
};
