"use client";

import { useMemo, useState } from "react";
import { Crop, Maximize, ScanSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { reshapeRect, snapRect } from "@/tools/image/_kit/crop-rect";
import { PictureCropper } from "@/tools/image/_kit/picture-cropper";
import { wholeOf, type Rect } from "@/tools/image/_kit/size-plan";

import { NoPreview } from "../_kit/no-preview";
import { PlayBar } from "../_kit/play-bar";
import { runJob } from "../_kit/run-job";
import { SingleMedia } from "../_kit/single-media";
import { evenSize } from "../_kit/sizes";
import { useAutoJob } from "../_kit/use-auto-job";
import type { OpenMedia } from "../_kit/use-media";
import { useStage } from "../_kit/use-stage";
import { VideoAction } from "../_kit/video-action";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const SHAPES = [
  { value: "free", label: "Free" },
  { value: "9:16", label: "9:16, upright" },
  { value: "4:5", label: "4:5, portrait post" },
  { value: "1:1", label: "1:1, square" },
  { value: "4:3", label: "4:3, classic screen" },
  { value: "16:9", label: "16:9, wide" },
] as const;

type Shape = (typeof SHAPES)[number]["value"];

/** Smallest side that every encoder takes. */
const LEAST = 64;

/** Gives the width of a shape divided by its height. */
const ratioOf = (shape: Shape): number | undefined => {
  if (shape === "free") return undefined;
  const [across, down] = shape.split(":").map(Number);
  return across / down;
};

/** Marks the area of one video that stays. */
const Editor = ({ entry }: { entry: OpenMedia }) => {
  const { file, info } = entry;
  const { width, height } = info.video!;
  const size = useMemo(() => ({ width, height }), [width, height]);
  const stage = useStage(entry);
  const [shape, setShape] = useState<Shape>("free");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [rect, setRect] = useState<Rect>(() => ({
    x: width * 0.1,
    y: height * 0.1,
    width: width * 0.8,
    height: height * 0.8,
  }));
  const [bars, setBars] = useState<{ busy: boolean; text?: string }>({
    busy: false,
  });
  const still = useAutoJob(
    "thumbnails",
    useMemo(
      () => (stage.canPlay ? null : { file, count: 1, height: 720 }),
      [file, stage.canPlay],
    ),
  );
  const ratio = ratioOf(shape);
  const snapped = snapRect(rect, size);
  // Whole even numbers, so that nothing is stretched by a pixel.
  const even = evenSize(snapped);
  const crop = {
    x: snapped.x,
    y: snapped.y,
    width: even.width > width - snapped.x ? even.width - 2 : even.width,
    height: even.height > height - snapped.y ? even.height - 2 : even.height,
  };
  const isTiny = crop.width < LEAST || crop.height < LEAST;

  /** Looks for black bars and marks what is inside. */
  const findBars = async () => {
    setBars({ busy: true });
    try {
      const found = await runJob("findBars", { file, height });
      if (found) {
        setShape("free");
        setRect(found);
      }
      setBars({
        busy: false,
        text: found
          ? "Black bars found. The area inside is marked."
          : "This video has no black bars.",
      });
    } catch (problem) {
      setBars({ busy: false, text: (problem as Error).message });
    }
  };

  return (
    <>
      {!stage.canPlay && <NoPreview />}
      <OptionBar>
        <InlineSelect
          label="Shape"
          value={shape}
          options={SHAPES}
          onChange={(next) => {
            setShape(next);
            const wanted = ratioOf(next);
            if (wanted) setRect(reshapeRect(rect, wanted, size));
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setRect(
              ratio ? reshapeRect(wholeOf(size), ratio, size) : wholeOf(size),
            )
          }
        >
          <Maximize aria-hidden="true" />
          As large as possible
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={bars.busy}
          onClick={() => void findBars()}
        >
          <ScanSearch aria-hidden="true" />
          {bars.busy ? "Looking…" : "Find black bars"}
        </Button>
      </OptionBar>
      {bars.text && <StatusLine success={bars.text} />}
      <PictureCropper
        picture={still.output?.[0]}
        media={
          stage.canPlay && (
            <video {...stage.video} className="block size-full bg-black" />
          )
        }
        size={size}
        rect={rect}
        ratio={ratio}
        onChange={setRect}
      />
      {stage.canPlay && (
        <PlayBar player={stage.player} duration={info.duration} />
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <InlineSelect
          label="Quality"
          value={quality}
          options={VIDEO_QUALITIES}
          onChange={setQuality}
        />
        <p className="text-sm text-muted tabular-nums">
          {crop.width} × {crop.height} of {width} × {height} pixels stay
        </p>
      </div>
      {isTiny && (
        <StatusLine
          error={`Mark a larger area. Both sides need at least ${LEAST} pixels.`}
        />
      )}
      <VideoAction
        entry={entry}
        change={{ quality, always: true, crop }}
        suffix="cropped"
        label="Crop video"
        busyLabel="Cropping"
        icon={Crop}
        disabled={isTiny}
      />
    </>
  );
};

/** Video Cropper: cuts off the edges of a video. */
const VideoCropper = () => (
  <SingleMedia need="picture">
    {(entry) => <Editor entry={entry} />}
  </SingleMedia>
);

export default VideoCropper;
