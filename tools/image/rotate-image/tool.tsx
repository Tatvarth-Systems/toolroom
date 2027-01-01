"use client";

import { useEffect, useRef, useState } from "react";
import {
  CaretsToAxisDashedHorizontal,
  CaretsToAxisDashedVertical,
  RotateCcw,
  RotateCw,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { OptionBar } from "@/tools/data/_table/controls";
import { CHECKERBOARD } from "@/tools/design/_kit/css";
import { Slider } from "@/tools/design/_kit/slider";

import { FormatSelect } from "../_kit/format-options";
import type { FormatChoice } from "../_kit/formats";
import { paintPicture, posedSize, type Pose } from "../_kit/paint";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { flip, turnBy, UPRIGHT, wholeOf, type Turn } from "../_kit/size-plan";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";

const START: Pose = { turn: UPRIGHT, tilt: 0 };

/** Shows a picture as it will be saved, with lines to straighten it by. */
const PosePreview = ({
  picture,
  pose,
}: {
  picture: ImageBitmap;
  pose: Pose;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { turn, tilt } = pose;
  useEffect(() => {
    const target = canvas.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    const size = posedSize(picture, { turn, tilt });
    target.width = size.width;
    target.height = size.height;
    paintPicture(
      context,
      picture,
      picture,
      { turn, tilt },
      { from: wholeOf(size), to: wholeOf(size) },
    );
    if (!tilt) return;
    context.lineWidth = Math.max(1, size.width / 900);
    for (let line = 1; line < 8; line += 1) {
      context.strokeStyle =
        line === 4 ? "rgb(255 255 255 / 0.9)" : "rgb(255 255 255 / 0.45)";
      context.beginPath();
      context.moveTo((size.width * line) / 8, 0);
      context.lineTo((size.width * line) / 8, size.height);
      context.moveTo(0, (size.height * line) / 8);
      context.lineTo(size.width, (size.height * line) / 8);
      context.stroke();
    }
  }, [picture, turn, tilt]);
  return (
    <div className="flex h-[55vh] items-center justify-center rounded-lg border border-border bg-surface-muted p-3">
      <canvas
        ref={canvas}
        role="img"
        aria-label="The picture as it will be saved"
        className="max-h-full max-w-full"
        style={{ background: CHECKERBOARD }}
      />
    </div>
  );
};

/** Rotate Image: turns, mirrors and straightens one or many pictures. */
const RotateImage = () => {
  const pictures = usePictures({ preview: 1200 });
  const [poses, setPoses] = useState<ReadonlyMap<number, Pose>>(new Map());
  const [together, setTogether] = useState(false);
  const [chosen, setChosen] = useState<number>();
  const [format, setFormat] = useState<FormatChoice>("same");

  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];
  const pose = (shown && poses.get(shown.id)) ?? START;
  const isAll = together && open.length > 1;

  const results = useResults(pictures.entries, ({ id, look }) => ({
    ...(poses.get(id) ?? START),
    format,
    quality:
      format === "png" || (format === "same" && look.format === "PNG")
        ? 100
        : 92,
    keepSmaller: true,
  }));

  /** Changes the pictures the buttons apply to. */
  const change = (step: (pose: Pose) => Pose) =>
    setPoses((current) => {
      const next = new Map(current);
      for (const { id } of isAll ? open : shown ? [shown] : [])
        next.set(id, step(current.get(id) ?? START));
      return next;
    });
  /** Turns or flips. */
  const turn = (step: (turn: Turn) => Turn) =>
    change((current) => ({ ...current, turn: step(current.turn) }));

  if (!pictures.entries.length)
    return <PictureDrop pictures={pictures} title="Drop pictures to rotate" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => turn((now) => turnBy(now, -1))}
        >
          <RotateCcw aria-hidden="true" />
          Left
        </Button>
        <Button
          variant="secondary"
          onClick={() => turn((now) => turnBy(now, 1))}
        >
          <RotateCw aria-hidden="true" />
          Right
        </Button>
        <Button
          variant="secondary"
          onClick={() => turn((now) => flip(now, "across"))}
        >
          <CaretsToAxisDashedVertical aria-hidden="true" />
          Mirror
        </Button>
        <Button
          variant="secondary"
          onClick={() => turn((now) => flip(now, "down"))}
        >
          <CaretsToAxisDashedHorizontal aria-hidden="true" />
          Flip top to bottom
        </Button>
        <Button variant="ghost" onClick={() => change(() => START)}>
          <Undo2 aria-hidden="true" />
          Reset
        </Button>
      </div>
      {shown?.look.preview && (
        <PosePreview picture={shown.look.preview} pose={pose} />
      )}
      <Slider
        label="Straighten"
        unit="°"
        min={-20}
        max={20}
        step={0.1}
        value={pose.tilt}
        onChange={(tilt) => change((current) => ({ ...current, tilt }))}
      />
      <OptionBar>
        {open.length > 1 && (
          <Checkbox
            label="Change all pictures together"
            checked={together}
            onChange={(event) => setTogether(event.target.checked)}
          />
        )}
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="rotated"
        zipName="rotated-pictures.zip"
        selected={shown?.id}
        onSelect={setChosen}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default RotateImage;
